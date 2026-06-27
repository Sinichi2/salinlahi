// ponytail: CPU for batch indexing — avoids Bun/WebGPU ORT teardown segfault on Windows
process.env.RAG_EMBEDDING_DEVICE = 'cpu'

import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const okFile = join(root, 'data', '.index-kb.ok')

const pdfPath = process.argv[2]

async function main() {
  const { ragConfig } = await import('../src/ai-model/tools/rag_pipeline/config.ts')
  const { embeddingSelfCheck, resolveEmbeddingModel } = await import(
    '../src/ai-model/tools/rag_pipeline/embeddings.ts'
  )
  const { loadKbChunks } = await import('../src/ai-model/tools/rag_pipeline/ingest.ts')
  const { indexDocuments } = await import('../src/ai-model/tools/rag_pipeline/retrieval.ts')

  const targetPdf = pdfPath ?? ragConfig.kbPdfPath
  const source = targetPdf.split(/[/\\]/).pop() ?? 'kb.pdf'

  console.log(`Indexing ${targetPdf} → Qdrant collection "${ragConfig.collectionName}"`)
  console.log(
    `Embedding: ${ragConfig.embeddingModel} → ${resolveEmbeddingModel()} (${ragConfig.embeddingDevice}/${ragConfig.embeddingDtype})`,
  )

  await embeddingSelfCheck()
  const chunks = await loadKbChunks(targetPdf)
  console.log(`Extracted ${chunks.length} chunks`)

  const count = await indexDocuments(chunks, source)
  console.log(`Upserted ${count} vectors to Qdrant`)

  await Bun.write(okFile, String(count))
}

main().catch((error) => {
  console.error('Index failed:', error)
  process.exit(1)
})
