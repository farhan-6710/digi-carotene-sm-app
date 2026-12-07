import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

export async function touchOrganicAccountLastSynced(
  organicAccountId: string,
): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .update({ last_synced_at: new Date().toISOString() })
    .eq("id", organicAccountId);

  if (error) throw new Error(error.message);
}
