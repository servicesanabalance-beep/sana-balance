import { createClient } from '@supabase/supabase-js'

/**
 * Supabase client with the service-role key. SERVER ONLY (API routes / webhooks).
 * It bypasses RLS, so never import it from client components and never expose the key.
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured')
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
