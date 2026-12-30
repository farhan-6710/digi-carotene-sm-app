import { AD_PLATFORMS, ORGANIC_PLATFORMS } from "../results/accountColumns";
import { cleanGoogleId, cleanMetaId, getGoogleIds, isMetaAdAccountId, isOrganicId } from "../results/accountIds";
import { connectAd, connectOrganic, findConnected } from "../results/connectAccount";
import { readKey } from "../results/readKey";
import { isId } from "../lib/checkId";
import { isFilled } from "../lib/isFilled";
import { can } from "../lib/permissions";
import { sendSteps } from "../lib/sendSteps";
import { getTeamMember } from "../lib/signedInUser";

// Connecting can read any account that the key of the organisation may read, so only those with that permission may do it
const NOT_ALLOWED = { error: "You don't have permission to do that." };

// Why this ad account can't be connected, or null when it can
function findAdProblem({ platform, ad_account_id, manager_id, client_id }) {
  if (!AD_PLATFORMS.includes(platform)) return "Pick Meta or Google.";
  if (!isFilled(ad_account_id)) return "The ad account ID is required.";
  if (platform === "google_ads" && !isFilled(manager_id)) return "A Google ad account needs a manager ID.";
  if (platform === "meta_ads" && !isMetaAdAccountId(cleanMetaId(ad_account_id))) {
    return "The Meta ad account ID should be digits only (e.g. 1234567890).";
  }
  if (client_id && !isId(client_id)) return "Pick a client from the list.";
  return null;
}

// Why this account can't be connected, or null when it can
function findOrganicProblem({ platform, account_id, client_id }) {
  if (!ORGANIC_PLATFORMS.includes(platform)) return "Pick Instagram or Facebook.";
  if (!isFilled(account_id)) return "The account ID is required.";
  if (!isOrganicId(account_id.trim())) return "The account ID should be digits only (e.g. 17841400000000000).";
  if (client_id && !isId(client_id)) return "Pick a client from the list.";
  return null;
}

// Connect a Meta or Google ad account and load its last 90 days
export async function connectAdAccount(req, res) {
  const { supabase } = res.locals;
  if (!can(await getTeamMember(res.locals), "results.create")) return res.status(403).json(NOT_ALLOWED);
  const problem = findAdProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { platform, ad_account_id, manager_id } = req.body;
  if (platform === "google_ads") getGoogleIds({ ad_account_id, manager_id }); // stops here when one is not a number
  const externalId = platform === "google_ads" ? cleanGoogleId(ad_account_id) : cleanMetaId(ad_account_id);

  const existing = await findConnected(supabase, platform, externalId);
  if (existing) return res.status(409).json({ error: `"${existing.account_name}" is already connected.` });

  const key = await readKey(supabase, platform);
  const form = { ...req.body, ad_account_id: externalId };
  await sendSteps(res, (steps) => connectAd(supabase, form, { ...steps, key }));
}

// Connect an Instagram account and load its last 90 days, or connect a Facebook Page
export async function connectOrganicAccount(req, res) {
  const { supabase } = res.locals;
  if (!can(await getTeamMember(res.locals), "results.create")) return res.status(403).json(NOT_ALLOWED);
  const problem = findOrganicProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const externalId = req.body.account_id.trim();
  const existing = await findConnected(supabase, req.body.platform, externalId);
  if (existing) return res.status(409).json({ error: `"${existing.account_name}" is already connected.` });

  const key = await readKey(supabase, req.body.platform);
  const form = { ...req.body, account_id: externalId };
  await sendSteps(res, (steps) => connectOrganic(supabase, form, { ...steps, key }));
}
