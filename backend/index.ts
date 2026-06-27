import { signIn } from './src/authentication/signin.auth'
import { signUp } from './src/authentication/signup.auth'
import { getGoogleOAuthUrl } from './src/authentication/google.auth'
import { verifyAccessToken } from './src/authentication/session.auth'
import { isAuthFailure, type SignInPayload, type SignUpPayload } from './src/authentication/types'
import { corsHeaders, jsonResponse } from './src/lib/http'

const PORT = Number(process.env.PORT ?? 3000)

function getBearerToken(request: Request): string | null {
  const header = request.headers.get('Authorization')
  if (!header?.startsWith('Bearer ')) return null
  return header.slice(7).trim()
}

async function parseJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T
  } catch {
    return null
  }
}

Bun.serve({
  port: PORT,
  hostname: '0.0.0.0',
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) })
    }

    const url = new URL(request.url)

    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse({ ok: true }, 200, request)
    }

    if (request.method === 'GET' && url.pathname === '/auth/google') {
      const result = await getGoogleOAuthUrl(request)
      if (isAuthFailure(result)) {
        return jsonResponse(result, 400, request)
      }
      return jsonResponse(result, 200, request)
    }

    if (request.method === 'GET' && url.pathname === '/auth/session') {
      const token = getBearerToken(request)
      if (!token) {
        return jsonResponse({ error: 'Missing access token.' }, 401, request)
      }

      const result = await verifyAccessToken(token)
      if (isAuthFailure(result)) {
        return jsonResponse(result, 401, request)
      }
      return jsonResponse(result, 200, request)
    }

    if (request.method === 'POST' && url.pathname === '/auth/signup') {
      const body = await parseJson<SignUpPayload>(request)
      if (!body) {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, request)
      }

      const result = await signUp(body)
      if (isAuthFailure(result)) {
        return jsonResponse(result, 400, request)
      }
      return jsonResponse(result, 200, request)
    }

    if (request.method === 'POST' && url.pathname === '/auth/signin') {
      const body = await parseJson<SignInPayload>(request)
      if (!body) {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, request)
      }

      const result = await signIn(body)
      if (isAuthFailure(result)) {
        return jsonResponse(result, 401, request)
      }
      return jsonResponse(result, 200, request)
    }

    if (request.method === 'POST' && url.pathname === '/faq/chat') {
      const body = await parseJson<{ message: string; threadId?: string; location?: { lat: number; lng: number } }>(request)
      if (!body) {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, request)
      }

      const { chat } = await import('./src/ai-model/chat.ts')
      const result = await chat(body)
      if ('error' in result) {
        return jsonResponse(result, 400, request)
      }
      return jsonResponse(result, 200, request)
    }

    return jsonResponse({ error: 'Not found.' }, 404, request)
  },
})

console.log(`Salinlahi API listening on http://localhost:${PORT}`)
