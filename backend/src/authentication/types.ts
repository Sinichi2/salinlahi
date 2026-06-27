export type SignUpPayload = {
  firstName: string
  lastName: string
  email: string
  phone: string
  gender: 'male' | 'female'
  birthdate: string
  password: string
}

export type SignInPayload = {
  identifier: string
  password: string
}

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

export type AuthSuccess = {
  session: AuthSessionPayload
}

export type AuthFailure = {
  error: string
}

export type AuthResult = AuthSuccess | AuthFailure

export function authError(message: string): AuthFailure {
  return { error: message }
}

export function isAuthFailure(result: unknown): result is AuthFailure {
  return typeof result === 'object' && result !== null && 'error' in result
}
