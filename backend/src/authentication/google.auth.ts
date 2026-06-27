import { getSupabaseAnon } from '../lib/supabase'
import { getAllowedOrigin } from '../lib/http'
import { authError, type AuthFailure } from './types'

export async function getGoogleOAuthUrl(request?: Request): Promise<AuthFailure | { url: string }> {
  const supabase = getSupabaseAnon()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: getAllowedOrigin(request) ?? undefined,
      skipBrowserRedirect: true,
    },
  })

  if (error || !data.url) {
    return authError(error?.message ?? 'Failed to start Google sign-in.')
  }

  return { url: data.url }
}
