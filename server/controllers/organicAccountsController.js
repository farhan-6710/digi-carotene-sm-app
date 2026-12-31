import {
  ALREADY_CONNECTED,
  ORGANIC_ACCOUNT_COLUMNS as COLUMNS,
  ORGANIC_ACCOUNT_PORTAL_FIELDS as PORTAL_FIELDS,
  ORGANIC_PLATFORMS,
} from "../results/accountColumns";
import { isId } from "../lib/checkId";
import { cleanText } from "../lib/cleanText";
import { isFilled } from "../lib/isFilled";
import { pick } from "../lib/pick";
import { getTeamMember } from "../lib/signedInUser";

// Why this account can't be saved, or null when it can
function findProblem({ platform, account_name, account_id, client_id }) {
  if (!ORGANIC_PLATFORMS.includes(platform)) return "Pick Instagram or Facebook.";
  if (!isFilled(account_name) || !isFilled(account_id)) return "Account name and account ID are required.";
  if (client_id && !isId(client_id)) return "Pick a client from the list.";
  return null;
}

// Get the Instagram and Facebook accounts the user may see, oldest first. ?client_id= gets those of one client
export async function getOrganicAccounts(req, res) {
  const { client_id } = req.query;
  if (client_id !== undefined && !isId(client_id)) return res.status(400).json({ error: "The request is not valid." });

  const query = res.locals.supabase.from("dc_growth_organic_accounts").select(COLUMNS);
  if (client_id) query.eq("client_id", client_id);
  const [member, { data }] = await Promise.all([
    getTeamMember(res.locals),
    query.order("created_at").order("id").throwOnError(),
  ]);
  res.json(member ? data : data.map((account) => pick(account, PORTAL_FIELDS)));
}

// Change an account
export async function updateOrganicAccount(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { platform, account_name, account_id, client_id } = req.body;
  const { data, error } = await res.locals.supabase
    .from("dc_growth_organic_accounts")
    .update({
      platform,
      account_name: cleanText(account_name),
      account_id: cleanText(account_id),
      client_id: client_id || null,
    })
    .eq("id", req.params.id)
    .select(COLUMNS)
    .maybeSingle();
  if (error?.code === "23505") return res.status(409).json({ error: ALREADY_CONNECTED[platform] });
  if (error) throw error;
  if (!data) return res.status(404).json({ error: "Account not found." });
  res.json(data);
}

// Remove an account. The database removes its stored numbers with it
export async function deleteOrganicAccount(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_growth_organic_accounts")
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "Account not found." });
  res.json({ success: true });
}
