export function requireEnv(key: string): string {
  const value = process.env[key]
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`)
  }
  return value
}

/** First non-empty env var from the list (supports legacy/local naming). */
export function requireEnvOneOf(keys: string[]): string {
  for (const key of keys) {
    const value = process.env[key]
    if (value) {
      return value
    }
  }
  throw new Error(`Missing environment variable (one of): ${keys.join(', ')}`)
}

/** LangChain Google GenAI reads GOOGLE_API_KEY; we accept GEMINI_API_KEY too. */
export function ensureGoogleApiKey(): string {
  const key = process.env.GOOGLE_API_KEY ?? process.env.GEMINI_API_KEY
  if (!key) {
    throw new Error('Missing environment variable (one of): GOOGLE_API_KEY, GEMINI_API_KEY')
  }
  if (!process.env.GOOGLE_API_KEY) {
    process.env.GOOGLE_API_KEY = key
  }
  return key
}
