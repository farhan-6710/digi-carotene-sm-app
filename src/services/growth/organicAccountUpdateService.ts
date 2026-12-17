import type {
  OrganicAccount,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/accounts";
import { DB } from "@/services/db";
import { mapOrganic, normalizeClientId } from "@/services/growth/growthAccountMappers";
import type { OrganicRow } from "@/services/growth/growthAccountMappers";
import { supabase } from "@/services/supabaseClient";

export async function updateOrganicAccount(
  id: string,
  form: OrganicAccountForm,
): Promise<OrganicAccount> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .update({
      platform: form.platform,
      account_name: form.accountName.trim(),
      account_id: form.accountId.trim(),
      client_id: normalizeClientId(form.clientId),
    })
    .eq("id", id)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapOrganic(data as OrganicRow);
}

export async function deleteOrganicAccount(id: string): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}
