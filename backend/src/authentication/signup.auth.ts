import { getSupabaseAdmin } from '../lib/supabase'
import {
  authError,
  type AuthResult,
  type SignUpPayload,
} from './types'

function validateSignUp(payload: SignUpPayload): string | null {
  if (!payload.firstName.trim()) return 'First name is required.'
  if (!payload.lastName.trim()) return 'Last name is required.'
  if (!payload.email.trim()) return 'Email is required.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
    return 'Enter a valid email address.'
  }
  if (!payload.phone.trim()) return 'Phone number is required.'
  if (!payload.gender) return 'Please select a gender.'
  if (!payload.birthdate) return 'Birthdate is required.'
  if (payload.password.length < 8) {
    return 'Password must be at least 8 characters.'
  }
  return null
}

export async function signUp(payload: SignUpPayload): Promise<AuthResult> {
  const validationError = validateSignUp(payload)
  if (validationError) {
    return authError(validationError)
  }

  const supabase = getSupabaseAdmin()
  const email = payload.email.trim().toLowerCase()

  const { error: createError } = await supabase.auth.admin.createUser({
    email,
    password: payload.password,
    email_confirm: true,
    user_metadata: {
      first_name: payload.firstName.trim(),
      last_name: payload.lastName.trim(),
      phone: payload.phone.trim(),
      gender: payload.gender,
      birthdate: payload.birthdate,
      email,
    },
  })

  if (createError) {
    return authError(createError.message)
  }

  const { data, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: payload.password,
  })

  if (signInError || !data.session) {
    return authError(signInError?.message ?? 'Account created but sign-in failed.')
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
