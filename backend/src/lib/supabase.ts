import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { requireEnv, requireEnvOneOf } from './env'

let adminClient: SupabaseClient | null = null
let anonClient: SupabaseClient | null = null

export function getSupabaseAdmin(): SupabaseClient {
  if (!adminClient) {
    adminClient = createClient(
      requireEnv('SUPABASE_URL'),
      requireEnvOneOf(['SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SERVICE_ROLE']),
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    )
  }
  return adminClient
}

export function getSupabaseAnon(): SupabaseClient {
  if (!anonClient) {
    anonClient = createClient(
      requireEnv('SUPABASE_URL'),
      requireEnvOneOf(['SUPABASE_ANON_KEY', 'SUPABASE_KEY']),
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    )
  }
  return anonClient
}
