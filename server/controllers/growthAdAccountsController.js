import { isId } from "../lib/checkId";
import { cleanText } from "../lib/cleanText";
import { isFilled } from "../lib/isFilled";

const COLUMNS = `id, client_id, client_name, account_name, ad_account_id, currency_code, platform, manager_id,
  last_synced_at`;
const PLATFORMS = ["meta_ads", "google_ads"];
const DEFAULT_CURRENCY = "INR";

const ALREADY_CONNECTED = {
  meta_ads: "This ad account is already connected.",
  google_ads: "This Google ad account is already connected.",
};

// Google shows its ids as 123-456-7890, but works with the digits only
const cleanGoogleId = (id) => id.replace(/[-\s]/g, "");

// Meta ids start with act_
const cleanMetaId = (id) => (id.trim().startsWith("act_") ? id.trim() : `act_${id.trim()}`);

// Say what is wrong with the values, or nothing when they are fine
function findProblem({ platform, account_name, ad_account_id, manager_id, client_id }) {
  if (!PLATFORMS.includes(platform)) return "Pick Meta or Google.";
  if (!isFilled(account_name) || !isFilled(ad_account_id)) return "Account name and ad account ID are required.";
  if (platform === "google_ads" && !isFilled(manager_id)) return "A Google ad account needs a manager ID.";
  if (client_id && !isId(client_id)) return "Pick a client from the list.";
}

// The account also keeps the name of its client
async function getClientName(supabase, clientId) {
  if (!clientId) return "";
  const { data } = await supabase.from("clients").select("client_name").eq("id", clientId).maybeSingle().throwOnError();
  return data?.client_name ?? "";
}

// Get the Meta and Google ad accounts the user may see, oldest first. ?client_id= gets those of one client
export async function getAdAccounts(req, res) {
  const { client_id } = req.query;
  if (client_id !== undefined && !isId(client_id)) return res.status(400).json({ error: "The request is not valid." });

  const query = res.locals.supabase.from("growth_ad_accounts").select(COLUMNS);
  if (client_id) query.eq("client_id", client_id);
  const { data } = await query.order("created_at").order("id").throwOnError();
  res.json(data);
}

// Change an ad account
export async function updateAdAccount(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { platform, account_name, ad_account_id, currency_code, manager_id, client_id } = req.body;
  const { data: account } = await supabase
    .from("growth_ad_accounts")
    .select("client_id")
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!account) return res.status(404).json({ error: "Ad account not found." });

  const columns = {
    platform,
    client_id: client_id || null,
    account_name: cleanText(account_name),
    ad_account_id: platform === "google_ads" ? cleanGoogleId(ad_account_id) : cleanMetaId(ad_account_id),
    currency_code: cleanText(currency_code) ?? DEFAULT_CURRENCY,
  };
  if (platform === "google_ads") columns.manager_id = cleanGoogleId(manager_id);
  // The same client keeps its stored name, because the person who edits may not be allowed to see that client
  if (columns.client_id !== account.client_id) columns.client_name = await getClientName(supabase, client_id);

  const { data, error } = await supabase
    .from("growth_ad_accounts")
    .update(columns)
    .eq("id", req.params.id)
    .select(COLUMNS)
    .maybeSingle();
  if (error?.code === "23505") return res.status(409).json({ error: ALREADY_CONNECTED[platform] });
  if (error) throw error;
  if (!data) return res.status(404).json({ error: "Ad account not found." });
  res.json(data);
}

// Remove an ad account. The database removes its stored numbers with it
export async function deleteAdAccount(req, res) {
  const { data } = await res.locals.supabase
    .from("growth_ad_accounts")
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "Ad account not found." });
  res.json({ success: true });
}
