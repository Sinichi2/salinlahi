import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'

/** transformers.js reads HF_TOKEN/HF_ACCESS_TOKEN from env, not the CLI cache. */
export async function ensureHfToken(): Promise<void> {
  if (process.env.HF_TOKEN?.trim() || process.env.HF_ACCESS_TOKEN?.trim()) return

  const paths = [
    join(homedir(), '.cache', 'huggingface', 'token'),
    join(homedir(), '.huggingface', 'token'),
  ]

  for (const path of paths) {
    try {
      const token = (await readFile(path, 'utf8')).trim()
      if (token) {
        process.env.HF_TOKEN = token
        return
      }
    } catch {
      // try next path
    }
  }
}
