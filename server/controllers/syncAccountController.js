import { AD_ACCOUNT_COLUMNS, ORGANIC_ACCOUNT_COLUMNS } from "../results/accountColumns";
import { readKey } from "../results/readKey";
import { syncAccount } from "../results/syncAccount";
import { sendSteps } from "../lib/sendSteps";

// The Refetch button: load the last 90 days of an account again. Whoever may see the account may do this. The ids for
// Meta and Google come from our own row, never from the request, because the key of the organisation can read
// the accounts of all its clients

// Refetch a Meta or Google ad account
export async function syncAdAccount(req, res) {
  const { supabase } = res.locals;
  const { data: account } = await supabase
    .from("dc_growth_ad_accounts")
    .select(AD_ACCOUNT_COLUMNS)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!account) return res.status(404).json({ error: "Ad account not found." });

  const key = await readKey(supabase, account.platform);
  await sendSteps(res, async (steps) => {
    await syncAccount(supabase, "dc_growth_ad_accounts", account, { ...steps, key });
    return { success: true };
  });
}

// Refetch an Instagram account
export async function syncOrganicAccount(req, res) {
  const { supabase } = res.locals;
  const { data: account } = await supabase
    .from("dc_growth_organic_accounts")
    .select(ORGANIC_ACCOUNT_COLUMNS)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!account) return res.status(404).json({ error: "Account not found." });
  if (account.platform !== "instagram") {
    const error = "The numbers of a Facebook Page are always up to date.";
    return res.status(400).json({ error });
  }

  const key = await readKey(supabase, account.platform);
  await sendSteps(res, async (steps) => {
    await syncAccount(supabase, "dc_growth_organic_accounts", account, { ...steps, key });
    return { success: true };
  });
}
