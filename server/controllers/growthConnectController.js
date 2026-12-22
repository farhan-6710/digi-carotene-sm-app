import { AD_PLATFORMS, ORGANIC_PLATFORMS } from "../growth/accountColumns";
import { cleanGoogleId, cleanMetaId, getGoogleIds, isMetaAdAccountId, isOrganicId } from "../growth/accountIds";
import { connectAd, connectOrganic, findConnected } from "../growth/connectAccount";
import { isId } from "../lib/checkId";
import { isFilled } from "../lib/isFilled";
import { sendSteps } from "../lib/sendSteps";

// Connecting can read any account our keys may read, so only the team may do it. The database knows who that is
async function isDeliveryTeam(supabase) {
  const { data } = await supabase.rpc("is_delivery_team").throwOnError();
  return data === true;
}

const NOT_ALLOWED = "You don't have permission to do that.";

// Say what is wrong with the values, or nothing when they are fine
function findAdProblem({ platform, ad_account_id, manager_id, client_id }) {
  if (!AD_PLATFORMS.includes(platform)) return "Pick Meta or Google.";
  if (!isFilled(ad_account_id)) return "The ad account ID is required.";
  if (platform === "google_ads" && !isFilled(manager_id)) return "A Google ad account needs a manager ID.";
  if (platform === "meta_ads" && !isMetaAdAccountId(cleanMetaId(ad_account_id))) {
    return "The Meta ad account ID should be digits only (e.g. 1234567890).";
  }
  if (client_id && !isId(client_id)) return "Pick a client from the list.";
}

function findOrganicProblem({ platform, account_id, client_id }) {
  if (!ORGANIC_PLATFORMS.includes(platform)) return "Pick Instagram or Facebook.";
  if (!isFilled(account_id)) return "The account ID is required.";
  if (!isOrganicId(account_id.trim())) return "The account ID should be digits only (e.g. 17841400000000000).";
  if (client_id && !isId(client_id)) return "Pick a client from the list.";
}

// Connect a Meta or Google ad account and load its last 90 days
export async function connectAdAccount(req, res) {
  const { supabase } = res.locals;
  if (!(await isDeliveryTeam(supabase))) return res.status(403).json({ error: NOT_ALLOWED });
  const problem = findAdProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { platform, ad_account_id, manager_id } = req.body;
  if (platform === "google_ads") getGoogleIds({ ad_account_id, manager_id }); // stops here when one is not a number
  const externalId = platform === "google_ads" ? cleanGoogleId(ad_account_id) : cleanMetaId(ad_account_id);

  const existing = await findConnected(supabase, platform, externalId);
  if (existing) return res.status(409).json({ error: `"${existing.account_name}" is already connected.` });

  await sendSteps(res, (steps) => connectAd(supabase, { ...req.body, ad_account_id: externalId }, steps));
}

// Connect an Instagram account and load its last 90 days, or connect a Facebook Page
export async function connectOrganicAccount(req, res) {
  const { supabase } = res.locals;
  if (!(await isDeliveryTeam(supabase))) return res.status(403).json({ error: NOT_ALLOWED });
  const problem = findOrganicProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const externalId = req.body.account_id.trim();
  const existing = await findConnected(supabase, req.body.platform, externalId);
  if (existing) return res.status(409).json({ error: `"${existing.account_name}" is already connected.` });

  await sendSteps(res, (steps) => connectOrganic(supabase, { ...req.body, account_id: externalId }, steps));
}
