import { createClient } from "@supabase/supabase-js";

import { freshToken } from "@/lib/axios";
import { onSessionChange } from "@/lib/session";

// A bridge: the areas that have not moved to our server yet still read Supabase through this client.
// It borrows the login of lib/session.js, so its own login functions do not work here. This file and
// /php/public-config.php go when the last area has moved (docs/TASKS.md, step 6).
// The values come from config.php via /php/public-config.php, loaded by index.html before the app.
const supabaseUrl = window.__APP_CONFIG__?.supabaseUrl;
const supabaseKey = window.__APP_CONFIG__?.supabasePublishableKey;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase config. Set supabase_url and supabase_publishable_key in scripts/php/config.php.",
  );
}

// Live updates keep their first token for good unless setAuth() is called without one: then they ask
// for a fresh token. So ask on every heartbeat (each 25 seconds), and at once when the login changes
const renewLiveToken = () => void supabase.realtime.setAuth();

export const supabase = createClient(supabaseUrl, supabaseKey, {
  accessToken: freshToken,
  realtime: { heartbeatCallback: renewLiveToken },
});
onSessionChange(renewLiveToken);

/** Public URL + key for Edge Function fetch (session token proves the user). */
export const supabaseConfig = {
  url: supabaseUrl,
  publishableKey: supabaseKey,
};
