import { isFilled } from "../lib/isFilled";
import { getOrganisationId } from "../lib/organisation";
import { encryptText } from "../lib/secretText";
import { isAdmin } from "../lib/signedInUser";

// The Meta and Google Ads keys of the own organisation. They are stored encrypted, and never logged or sent back
const TABLE = "dc_organisation_keys";
const COLUMNS = "meta_key, google_ads_key";

const NOT_ALLOWED = { error: "Only an admin can see or change the keys." };
const NOT_A_META_KEY = "This is not a Meta key. Paste the whole token of your system user.";
const NOT_A_GOOGLE_KEY = "This is not a Google Ads key. Paste the whole JSON key file of your service account.";

const META_KEY_PATTERN = /^[\w|-]{20,1000}$/;
const PRIVATE_KEY_START = "-----BEGIN PRIVATE KEY-----";

const toAnswer = (keys) => ({
  has_meta_key: Boolean(keys?.meta_key),
  has_google_ads_key: Boolean(keys?.google_ads_key),
});

// The Meta key without spaces around it, or null when it can't be one
function readMetaKey(text) {
  return isFilled(text) && META_KEY_PATTERN.test(text.trim()) ? text.trim() : null;
}

// The two parts of a Google key file that we use, or null when it is no such file. The rest is not stored: the file also
// holds addresses, and we ask only Google's own ones
function readGoogleKeyFile(text) {
  try {
    const { type, client_email, private_key } = JSON.parse(text);
    if (type !== "service_account" || !isFilled(client_email) || !isFilled(private_key)) return null;
    return private_key.startsWith(PRIVATE_KEY_START) ? JSON.stringify({ client_email, private_key }) : null;
  } catch {
    return null; // The error is not logged: it can hold a part of the key
  }
}

// Get which keys are saved, only as an admin
export async function getOrganisationKeys(_req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(NOT_ALLOWED);
  const { data } = await res.locals.supabase.from(TABLE).select(COLUMNS).maybeSingle().throwOnError();
  res.json(toAnswer(data));
}

// Save or remove one key, only as an admin: { meta_key } or { google_ads_key }, null removes it. The other one stays
export async function updateOrganisationKeys(req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(NOT_ALLOWED);
  const { meta_key, google_ads_key } = req.body;
  const isMeta = meta_key !== undefined;
  const isGoogle = google_ads_key !== undefined;
  if (isMeta === isGoogle) return res.status(400).json({ error: "Send one key at a time." });

  const typed = isMeta ? meta_key : google_ads_key;
  const key = isMeta ? readMetaKey(typed) : readGoogleKeyFile(typed);
  if (typed !== null && !key) return res.status(400).json({ error: isMeta ? NOT_A_META_KEY : NOT_A_GOOGLE_KEY });

  const { supabase } = res.locals;
  const encrypted = key && encryptText(key, await getOrganisationId(supabase));

  // The database fills in the organisation, and changes only the column that is sent
  const { data } = await supabase
    .from(TABLE)
    .upsert({ [isMeta ? "meta_key" : "google_ads_key"]: encrypted }, { onConflict: "organisation_id" })
    .select(COLUMNS)
    .single()
    .throwOnError();
  res.json(toAnswer(data));
}
