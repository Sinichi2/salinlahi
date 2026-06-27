const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'https://salinlahi-frontend--salinlahi.asia-southeast1.hosted.app',
]

function getAllowedOrigins(): string[] {
  return (process.env.FRONTEND_ORIGIN ?? DEFAULT_ORIGINS.join(','))
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export function getAllowedOrigin(request?: Request): string | null {
  const allowedOrigins = getAllowedOrigins()
  const requestOrigin = request?.headers.get('Origin')

  if (requestOrigin) {
    return allowedOrigins.includes(requestOrigin) ? requestOrigin : null
  }

  return allowedOrigins[0] ?? null
}

export function corsHeaders(request?: Request): Record<string, string> {
  const origin = getAllowedOrigin(request)
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  }

  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin
  }

  return headers
}

export function jsonResponse(
  body: unknown,
  status = 200,
  request?: Request,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(request),
    },
  })
}
