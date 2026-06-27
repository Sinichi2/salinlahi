import { extractText, getDocumentProxy } from 'unpdf'
import { ragConfig } from './config.ts'

export async function extractPdfText(pdfPath: string): Promise<string> {
  const bytes = new Uint8Array(await Bun.file(pdfPath).arrayBuffer())
  const pdf = await getDocumentProxy(bytes)
  const { text } = await extractText(pdf, { mergePages: true })
  const body = Array.isArray(text) ? text.join('\n\n') : text
  if (!body.trim()) throw new Error(`No text extracted from ${pdfPath}`)
  return body.replace(/\s+/g, ' ').trim()
}

export function chunkText(text: string): string[] {
  const { chunkSize, chunkOverlap } = ragConfig
  const chunks: string[] = []
  for (let i = 0; i < text.length; i += chunkSize - chunkOverlap) {
    const piece = text.slice(i, i + chunkSize).trim()
    if (piece) chunks.push(piece)
  }
  return chunks
}

export async function loadKbChunks(pdfPath = ragConfig.kbPdfPath): Promise<string[]> {
  return chunkText(await extractPdfText(pdfPath))
}
