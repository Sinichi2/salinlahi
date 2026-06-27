import { getSupabaseAdmin } from '../lib/supabase'
import { authError, type AuthResult } from './types'

export async function verifyAccessToken(accessToken: string): Promise<AuthResult> {
  if (!accessToken.trim()) {
    return authError('Missing access token.')
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.auth.getUser(accessToken)

  if (error || !data.user) {
    return authError('Invalid or expired session.')
  }

  return {
    session: {
      access_token: accessToken,
      refresh_token: '',
      expires_in: 0,
      token_type: 'bearer',
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    },
  }
}
