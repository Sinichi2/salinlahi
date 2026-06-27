import { pipeline, type FeatureExtractionPipeline } from '@huggingface/transformers'
import { Embeddings } from '@langchain/core/embeddings'
import { ragConfig } from './config.ts'
import { ensureHfToken } from './hf-token.ts'

type EmbedTask = 'query' | 'document'
type EmbedDevice = 'webgpu' | 'cpu'

/** Same weights; transformers.js only loads the ONNX community repo in Node. */
const MODEL_ALIASES: Record<string, string> = {
  'google/embeddinggemma-300m': 'onnx-community/embeddinggemma-300m-ONNX',
}

function resolveModel(model: string): string {
  return MODEL_ALIASES[model] ?? model
}

export function resolveEmbeddingModel(model: string = ragConfig.embeddingModel): string {
  return resolveModel(model)
}

let extractorPromise: Promise<FeatureExtractionPipeline> | null = null

function isAuthError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return message.includes('Unauthorized') || message.includes('401')
}

async function loadExtractor(device: EmbedDevice): Promise<FeatureExtractionPipeline> {
  await ensureHfToken()
  return (await pipeline('feature-extraction', resolveModel(ragConfig.embeddingModel), {
    device,
    dtype: ragConfig.embeddingDtype,
  })) as FeatureExtractionPipeline
}

async function getExtractor(): Promise<FeatureExtractionPipeline> {
  if (!extractorPromise) {
    extractorPromise = (async () => {
      try {
        return await loadExtractor(ragConfig.embeddingDevice)
      } catch (error) {
        if (isAuthError(error)) {
          throw new Error(
            'Hugging Face auth failed. Set HF_TOKEN in .env.dev.backend or run huggingface-cli login, ' +
              'and accept the Gemma license at huggingface.co/google/embeddinggemma-300m.',
            { cause: error },
          )
        }
        if (ragConfig.embeddingDevice !== 'webgpu') throw error
        console.warn('WebGPU embed failed, falling back to cpu:', error)
        return loadExtractor('cpu')
      }
    })()
  }
  return extractorPromise
}

function prefix(task: EmbedTask, text: string): string {
  return task === 'query'
    ? `${ragConfig.queryPrefix}${text}`
    : `${ragConfig.documentPrefix}${text}`
}

async function embedOne(task: EmbedTask, text: string): Promise<number[]> {
  const extractor = await getExtractor()
  const output = await extractor(prefix(task, text), { pooling: 'mean', normalize: true })
  return Array.from(output.data as Float32Array)
}

/** WebGPU-backed EmbeddingGemma (wasm fallback via config). */
export async function embedQuery(text: string): Promise<number[]> {
  return embedOne('query', text)
}

export async function embedDocuments(texts: string[]): Promise<number[][]> {
  return Promise.all(texts.map((text) => embedOne('document', text)))
}

export class EmbeddingGemmaEmbeddings extends Embeddings {
  embedDocuments(texts: string[]): Promise<number[][]> {
    return embedDocuments(texts)
  }

  embedQuery(text: string): Promise<number[]> {
    return embedQuery(text)
  }
}

/** ponytail: one assert-style sanity check — same text should cosine-sim > 0.99 */
export async function embeddingSelfCheck(): Promise<void> {
  const [a, b] = await embedDocuments(['Salinlahi waste rewards', 'Salinlahi waste rewards'])
  const dot = a.reduce((sum, v, i) => sum + v * (b[i] ?? 0), 0)
  if (dot < 0.99) throw new Error(`embedding self-check failed: cosine=${dot}`)
}
