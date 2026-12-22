import { createClient } from "@supabase/supabase-js";

// Base connection for every service. All API calls go through this single client.
// Values come from config.php via /php/public-config.php, loaded by index.html before the app.
const supabaseUrl = window.__APP_CONFIG__?.supabaseUrl;
const supabaseKey = window.__APP_CONFIG__?.supabasePublishableKey;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase config. Set supabase_url and supabase_publishable_key in scripts/php/config.php.",
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);

/** Public URL + key for Edge Function fetch (session token proves the user). */
export const supabaseConfig = {
  url: supabaseUrl,
  publishableKey: supabaseKey,
};
