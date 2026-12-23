import { createClient } from '@supabase/supabase-js'

// ATENÇÃO: nunca importe este arquivo em componentes client-side
// Este client bypassa o RLS via service_role
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error('Supabase env vars não configuradas: NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausentes.')
  }

  return createClient(url, key, { auth: { persistSession: false } })
}
