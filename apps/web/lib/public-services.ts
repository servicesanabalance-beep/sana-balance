import { createClient } from '@supabase/supabase-js'
import type { Service } from '@sana-balance/core'

/**
 * Active services read on the server with the public anon key, without cookies,
 * so pages that use it stay statically cacheable (ISR). Lets crawlers and AI
 * agents that do not run JavaScript see the current prices.
 */
export async function getPublicServices(): Promise<Service[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return []

  try {
    const supabase = createClient(url, key, { auth: { persistSession: false } })
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('name_de')
    if (error) return []
    return (data ?? []) as Service[]
  } catch {
    return []
  }
}
