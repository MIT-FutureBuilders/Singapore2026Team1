import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Values are injected at build time by build.js (esbuild define). Netlify: set the
// VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY environment variables.
const url = import.meta.env.VITE_SUPABASE_URL || '';
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

export const isSupabaseConfigured = Boolean(url && key);

export const supabase = isSupabaseConfigured
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;
