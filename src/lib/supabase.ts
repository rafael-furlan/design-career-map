import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/** Null when the env vars are missing, so the app keeps working with browser storage only. */
export const supabase = url && key ? createClient(url, key) : null
