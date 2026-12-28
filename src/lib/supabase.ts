import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error('Copy .env.example to .env.local and fill in both Supabase values, then restart the app.')
}

/** Uses the public key only. Row level security decides what each user can read or change. */
export const supabase = createClient(url, anonKey)
