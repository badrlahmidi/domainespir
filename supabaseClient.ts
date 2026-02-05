import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

// For Vite, environment variables must be prefixed with VITE_
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required. Copy .env.example to .env.local and fill in your Supabase URL and anon key.'
  );
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
