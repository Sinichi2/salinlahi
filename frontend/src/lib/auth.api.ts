import type { AuthSessionPayload } from './session'

const API_URL = import.meta.env.VITE_API_SERVER_URL ?? 'http://localhost:3000'

type SignUpRequest = {
  firstName: string
  lastName: string
  email: string
  phone: string
  gender: 'male' | 'female'
  birthdate: string
  password: string
}

type SignInRequest = {
  identifier: string
  password: string
}

async function postAuth<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = (await response.json()) as T & { error?: string }

  if (!response.ok) {
    throw new Error(data.error ?? 'Authentication request failed.')
  }

  return data
}

async function getAuth<T>(path: string, accessToken?: string): Promise<T> {
  const headers: Record<string, string> = {}
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  const response = await fetch(`${API_URL}${path}`, { headers })
  const data = (await response.json()) as T & { error?: string }

  if (!response.ok) {
    throw new Error(data.error ?? 'Authentication request failed.')
  }

  return data
}

export async function apiSignUp(payload: SignUpRequest): Promise<AuthSessionPayload> {
  const data = await postAuth<{ session: AuthSessionPayload }>('/auth/signup', payload)
  return data.session
}

export async function apiSignIn(payload: SignInRequest): Promise<AuthSessionPayload> {
  const data = await postAuth<{ session: AuthSessionPayload }>('/auth/signin', payload)
  return data.session
}

export async function apiGetGoogleAuthUrl(): Promise<string> {
  const data = await getAuth<{ url: string }>('/auth/google')
  return data.url
}

export async function apiVerifySession(accessToken: string): Promise<AuthSessionPayload> {
  const data = await getAuth<{ session: AuthSessionPayload }>('/auth/session', accessToken)
  return data.session
}
