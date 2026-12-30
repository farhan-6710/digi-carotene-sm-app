import { providerError } from "../lib/providerError";
import { syncGoogleAds } from "./syncGoogleAds";
import { syncInstagram } from "./syncInstagram";
import { syncMetaAds } from "./syncMetaAds";

const SYNCS = { meta_ads: syncMetaAds, google_ads: syncGoogleAds, instagram: syncInstagram };

// The accounts that are loading now, by their id. One server runs, so this list is complete
const loading = new Set();

// Loads the last 90 days of an account and saves them. `table` is where the account itself is stored,
// and `key` the Meta or Google key of the organisation
export async function syncAccount(supabase, table, account, { key, signal, onStep }) {
  // Two at once would each remove what the other one saved
  if (loading.has(account.id)) {
    throw providerError("This account is being refreshed right now. Try again in a few minutes.");
  }

  loading.add(account.id);
  try {
    const sync = SYNCS[account.platform];
    await sync(supabase, account, { key, signal, onStep });
    // The database lets only the team change an account. A client's Refetch saves the numbers but keeps the old time
    await supabase
      .from(table)
      .update({ last_synced_at: new Date().toISOString() })
      .eq("id", account.id)
      .throwOnError();
  } finally {
    loading.delete(account.id);
  }
}
