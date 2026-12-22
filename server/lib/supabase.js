import { createClient } from "@supabase/supabase-js";

// Stop at startup when a value is missing. The message names it, never its value
for (const name of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"]) {
  if (!process.env[name]) throw new Error(`${name} is missing. Add it to server/.env.`);
}

export const SUPABASE_URL = process.env.SUPABASE_URL;
export const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

// Supabase as the signed-in user, so row level security decides what they may see and change.
// Made for one request: it only passes the token on, and never saves or renews it
export function createUserClient(token) {
  return createClient(SUPABASE_URL, SUPABASE_KEY, { accessToken: async () => token });
}

// Supabase without a login, for a guest with a share link. It may only call what the database opens to everyone
export const guestSupabase = createUserClient(null);
