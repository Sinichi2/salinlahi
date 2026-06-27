import { QdrantVectorStore } from '@langchain/qdrant'
import { requireEnv } from '../../../lib/env.ts'
import { ragConfig } from './config.ts'
import { EmbeddingGemmaEmbeddings } from './embeddings.ts'

export function getVectorStore(): QdrantVectorStore {
  return new QdrantVectorStore(new EmbeddingGemmaEmbeddings(), {
    url: ragConfig.qdrantUrl || requireEnv('QDRANT_URL'),
    apiKey: ragConfig.qdrantApiKey || requireEnv('QDRANT_API_KEY'),
    collectionName: ragConfig.collectionName,
    collectionConfig: {
      vectors: {
        size: ragConfig.vectorSize,
        distance: 'Cosine',
      },
    },
  })
}
