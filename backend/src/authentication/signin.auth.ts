import { getSupabaseAdmin } from '../lib/supabase'
import {
  authError,
  type AuthResult,
  type SignInPayload,
} from './types'

async function resolveEmail(identifier: string): Promise<string | null> {
  const trimmed = identifier.trim()
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase()
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('profiles')
    .select('email')
    .eq('phone', trimmed)
    .maybeSingle()

  if (error || !data?.email) {
    return null
  }

  return data.email.toLowerCase()
}

export async function signIn(payload: SignInPayload): Promise<AuthResult> {
  if (!payload.identifier.trim()) {
    return authError('Email or mobile number is required.')
  }
  if (!payload.password) {
    return authError('Password is required.')
  }

  const email = await resolveEmail(payload.identifier)
  if (!email) {
    return authError('Invalid login credentials.')
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: payload.password,
  })

  if (error || !data.session) {
    return authError(error?.message ?? 'Invalid login credentials.')
  }

  return {
    session: {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
      expires_at: data.session.expires_at,
      token_type: data.session.token_type,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    },
  }
}
