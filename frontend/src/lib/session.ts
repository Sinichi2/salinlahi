export type AuthSessionPayload = {
  access_token: string
  refresh_token: string
  expires_in: number
  expires_at?: number
  token_type: string
  user: {
    id: string
    email?: string
  }
}

const SESSION_KEY = 'salinlahi_auth_session'

export function saveSession(session: AuthSessionPayload) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function getStoredSession(): AuthSessionPayload | null {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthSessionPayload
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

export function hasStoredSession(): boolean {
  return Boolean(getStoredSession()?.access_token)
}

/** Parse Supabase OAuth tokens from the URL hash after Google redirect. */
export function consumeOAuthHash(): AuthSessionPayload | null {
  const hash = window.location.hash.replace(/^#/, '')
  if (!hash) return null

  const params = new URLSearchParams(hash)
  const accessToken = params.get('access_token')
  const refreshToken = params.get('refresh_token')

  if (!accessToken || !refreshToken) return null

  const expiresIn = Number(params.get('expires_in') ?? 0)
  const expiresAt = params.get('expires_at')
  const tokenType = params.get('token_type') ?? 'bearer'

  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${window.location.search}`,
  )

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_in: expiresIn,
    expires_at: expiresAt ? Number(expiresAt) : undefined,
    token_type: tokenType,
    user: { id: '' },
  }
}
