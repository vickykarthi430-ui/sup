import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  // Fail fast and loudly if the server is misconfigured rather than
  // letting every request hit a confusing runtime error later.
  console.error(
    '[supabase] Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables. ' +
      'Copy backend/.env.example to backend/.env and fill in your Supabase project credentials.'
  );
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export default supabase;
