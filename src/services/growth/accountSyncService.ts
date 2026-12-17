import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

async function stampLastSynced(table: string, id: string): Promise<void> {
  const { error } = await supabase.from(table).update({ last_synced_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
}

export const touchOrganicAccountLastSynced = (id: string) => stampLastSynced(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE, id);
export const touchAdAccountLastSynced = (id: string) => stampLastSynced(DB.GROWTH_AD_ACCOUNTS.TABLE, id);
