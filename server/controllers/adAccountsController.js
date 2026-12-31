import {
  AD_ACCOUNT_COLUMNS as COLUMNS,
  AD_ACCOUNT_PORTAL_FIELDS as PORTAL_FIELDS,
  AD_PLATFORMS,
  ALREADY_CONNECTED,
  toAdAccount,
} from "../results/accountColumns";
import { cleanGoogleId, cleanMetaId } from "../results/accountIds";
import { isId } from "../lib/checkId";
import { cleanText } from "../lib/cleanText";
import { isFilled } from "../lib/isFilled";
import { pick } from "../lib/pick";
import { getTeamMember } from "../lib/signedInUser";

const DEFAULT_CURRENCY = "INR";

// Why this ad account can't be saved, or null when it can
function findProblem({ platform, account_name, ad_account_id, manager_id, client_id }) {
  if (!AD_PLATFORMS.includes(platform)) return "Pick Meta or Google.";
  if (!isFilled(account_name) || !isFilled(ad_account_id)) return "Account name and ad account ID are required.";
  if (platform === "google_ads" && !isFilled(manager_id)) return "A Google ad account needs a manager ID.";
  if (client_id && !isId(client_id)) return "Pick a client from the list.";
  return null;
}

// Get the Meta and Google ad accounts the user may see, oldest first. ?client_id= gets those of one client
export async function getAdAccounts(req, res) {
  const { client_id } = req.query;
  if (client_id !== undefined && !isId(client_id)) return res.status(400).json({ error: "The request is not valid." });

  const query = res.locals.supabase.from("dc_growth_ad_accounts").select(COLUMNS);
  if (client_id) query.eq("client_id", client_id);
  const [member, { data }] = await Promise.all([
    getTeamMember(res.locals),
    query.order("created_at").order("id").throwOnError(),
  ]);
  const accounts = data.map(toAdAccount);
  res.json(member ? accounts : accounts.map((account) => pick(account, PORTAL_FIELDS)));
}

// Change an ad account
export async function updateAdAccount(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { platform, account_name, ad_account_id, currency_code, manager_id, client_id } = req.body;
  const columns = {
    platform,
    client_id: client_id || null,
    account_name: cleanText(account_name),
    ad_account_id: platform === "google_ads" ? cleanGoogleId(ad_account_id) : cleanMetaId(ad_account_id),
    currency_code: cleanText(currency_code) ?? DEFAULT_CURRENCY,
  };
  if (platform === "google_ads") columns.manager_id = cleanGoogleId(manager_id);

  const { data, error } = await res.locals.supabase
    .from("dc_growth_ad_accounts")
    .update(columns)
    .eq("id", req.params.id)
    .select(COLUMNS)
    .maybeSingle();
  if (error?.code === "23505") return res.status(409).json({ error: ALREADY_CONNECTED[platform] });
  if (error) throw error;
  if (!data) return res.status(404).json({ error: "Ad account not found." });
  res.json(toAdAccount(data));
}

// Remove an ad account. The database removes its stored numbers with it
export async function deleteAdAccount(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_growth_ad_accounts")
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "Ad account not found." });
  res.json({ success: true });
}
