import { join } from 'node:path'

/** Edit these defaults; env vars override where noted. */
export const ragConfig = {
  /** transformers.js needs the ONNX hub id; google/* is aliased in embeddings.ts */
  embeddingModel: process.env.RAG_EMBEDDING_MODEL ?? 'google/embeddinggemma-300m',
  embeddingDevice: (process.env.RAG_EMBEDDING_DEVICE ?? 'webgpu') as 'webgpu' | 'cpu',
  /** fp32 for webgpu; q8 is fine on wasm. */
  embeddingDtype: (process.env.RAG_EMBEDDING_DTYPE ?? 'fp32') as 'fp32' | 'q8',

  qdrantUrl: process.env.QDRANT_URL ?? '',
  qdrantApiKey: process.env.QDRANT_API_KEY ?? '',
  collectionName: process.env.RAG_COLLECTION ?? 'salinlahi_kb',
  vectorSize: Number(process.env.RAG_VECTOR_SIZE ?? 768),

  topK: Number(process.env.RAG_TOP_K ?? 4),
  chunkSize: Number(process.env.RAG_CHUNK_SIZE ?? 800),
  chunkOverlap: Number(process.env.RAG_CHUNK_OVERLAP ?? 120),

  kbPdfPath:
    process.env.RAG_KB_PDF ??
    join(import.meta.dir, '../../../..', 'data/kb/ISS170 - Salinlahi Product information.pdf'),

  queryPrefix: 'task: search result | query: ',
  documentPrefix: 'title: none | text: ',
} as const

export type RagConfig = typeof ragConfig
