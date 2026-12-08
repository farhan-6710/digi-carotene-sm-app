/// <reference types="vite/client" />

/** Set by /php/public-config.php (from scripts/php/config.php) before the app loads. */
interface Window {
  __APP_CONFIG__?: { supabaseUrl: string; supabasePublishableKey: string };
}
