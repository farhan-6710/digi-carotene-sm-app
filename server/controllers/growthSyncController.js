import { AD_ACCOUNT_COLUMNS, ORGANIC_ACCOUNT_COLUMNS } from "../growth/accountColumns";
import { syncAccount } from "../growth/syncAccount";
import { sendSteps } from "../lib/sendSteps";

// The Refetch button: load the last 90 days of an account again. Whoever may see the account may do this. The ids for
// Meta and Google come from our own row, never from the request, because our keys can read every client's account

// Refetch a Meta or Google ad account
export async function syncAdAccount(req, res) {
  const { supabase } = res.locals;
  const { data: account } = await supabase
    .from("growth_ad_accounts")
    .select(AD_ACCOUNT_COLUMNS)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!account) return res.status(404).json({ error: "Ad account not found." });

  await sendSteps(res, async (steps) => {
    await syncAccount(supabase, "growth_ad_accounts", account, steps);
    return { success: true };
  });
}

// Refetch an Instagram account
export async function syncOrganicAccount(req, res) {
  const { supabase } = res.locals;
  const { data: account } = await supabase
    .from("growth_organic_accounts")
    .select(ORGANIC_ACCOUNT_COLUMNS)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!account) return res.status(404).json({ error: "Account not found." });
  if (account.platform !== "instagram") {
    const error = "Refetch for Facebook Pages is not available yet. Use Connected accounts to reconnect.";
    return res.status(400).json({ error });
  }

  await sendSteps(res, async (steps) => {
    await syncAccount(supabase, "growth_organic_accounts", account, steps);
    return { success: true };
  });
}
