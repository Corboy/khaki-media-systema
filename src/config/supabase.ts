import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// A more robust check to ensure the config is actual values and not placeholders
export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project-id')
);

// If not configured, we still create a client but we'll use isSupabaseConfigured 
// to prevent calls that would fail with obscure errors.
export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://missing-config.supabase.co',
  isSupabaseConfigured ? supabaseAnonKey : 'missing-key'
);

