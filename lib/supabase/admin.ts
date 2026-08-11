import { createClient } from '@supabase/supabase-js'

/**
 * Creates a Supabase client using the service role key.
 * Bypasses Row Level Security — use ONLY in server-side admin API routes.
 * Never expose this client or the service role key to the browser.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  if (!serviceKey || serviceKey === 'your_service_role_key_here') {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is not configured. ' +
      'Add it to .env.local from your Supabase Dashboard → Settings → API → service_role key.'
    )
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  })
}
