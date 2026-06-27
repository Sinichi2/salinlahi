import { Document } from '@langchain/core/documents'
import { ragConfig } from './config.ts'
import { getVectorStore } from './store.ts'

export type RetrievedChunk = {
  content: string
  score: number
  source?: string
}

/** Step 1: embed query → search Qdrant. */
export async function retrieve(query: string): Promise<RetrievedChunk[]> {
  const store = getVectorStore()
  const results = await store.similaritySearchWithScore(query, ragConfig.topK)
  return results.map(([doc, score]) => ({
    content: doc.pageContent,
    score,
    source: typeof doc.metadata.source === 'string' ? doc.metadata.source : undefined,
  }))
}

export function formatRetrievedContext(chunks: RetrievedChunk[]): string {
  if (!chunks.length) return 'No relevant knowledge base entries found.'
  return chunks
    .map((chunk, i) => `[${i + 1}] ${chunk.content}`)
    .join('\n\n')
}

export async function retrieveContext(query: string): Promise<string> {
  return formatRetrievedContext(await retrieve(query))
}

export async function indexDocuments(
  texts: string[],
  source: string,
): Promise<number> {
  if (!texts.length) return 0
  const store = getVectorStore()
  const docs = texts.map(
    (text, i) =>
      new Document({
        pageContent: text,
        metadata: { source, chunk: i },
      }),
  )
  await store.addDocuments(docs)
  return docs.length
}
