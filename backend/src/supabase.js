import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Null when unconfigured so the server still boots and /health still answers —
// routes that need the database return a friendly 503 instead of crashing.
export const supabase =
  url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

if (!supabase) {
  console.warn(
    '[supabase] SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set — ' +
      'POST /rsvp and GET /guests will return 503 until they are configured.'
  );
}
