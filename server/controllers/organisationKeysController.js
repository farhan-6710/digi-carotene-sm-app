import { isFilled } from "../lib/isFilled";
import { getOrganisationId } from "../lib/organisation";
import { encryptText } from "../lib/secretText";
import { isAdmin } from "../lib/signedInUser";

// The Meta, Google Ads and Gemini keys of the own organisation. They are stored encrypted, and never logged or sent back
const TABLE = "dc_organisation_keys";
const KEY_NAMES = ["meta_key", "google_ads_key", "gemini_key"];
const COLUMNS = KEY_NAMES.join(", ");

const NOT_ALLOWED = { error: "Only an admin can see or change the keys." };
const NOT_A_META_KEY = "This is not a Meta access token. Paste the whole token of your system user.";
const GOOGLE_KEY_AS_META_KEY = "This is a Google key. Paste it as the Google Ads key.";
const NOT_A_WHOLE_FILE = "This is not a complete JSON key file. Paste the whole file from Google Cloud.";
const IN_BASE64 = "This key is in base64. Paste the JSON key file from Google Cloud instead.";
const NOT_A_SERVICE_ACCOUNT =
  "This JSON file is not a service account key. Create a JSON key for your service account in Google Cloud.";

const NOT_A_GEMINI_KEY = "This is not a Gemini API key. Paste the whole key from Google AI Studio.";

const META_KEY_PATTERN = /^[\w|-]{20,1000}$/;
const GEMINI_KEY_PATTERN = /^[\w.-]{20,200}$/;
const PRIVATE_KEY_START = "-----BEGIN PRIVATE KEY-----";

const toAnswer = (keys) => ({
  has_meta_key: Boolean(keys?.meta_key),
  has_google_ads_key: Boolean(keys?.google_ads_key),
  has_gemini_key: Boolean(keys?.gemini_key),
});

// The content of a JSON file, or null when the text is none. The error is not logged: it can hold a part of the key
function readJsonFile(text) {
  try {
    const file = JSON.parse(text);
    return typeof file === "object" ? file : null;
  } catch {
    return null;
  }
}

// Why this text can't be the key with this name, or null when it can. It never repeats what was typed
function findProblem(name, text) {
  if (name === "gemini_key") return isFilled(text) && GEMINI_KEY_PATTERN.test(text.trim()) ? null : NOT_A_GEMINI_KEY;

  const isMeta = name === "meta_key";
  if (!isFilled(text)) return isMeta ? NOT_A_META_KEY : NOT_A_WHOLE_FILE;
  const file = readJsonFile(text);
  if (isMeta && file?.type === "service_account") return GOOGLE_KEY_AS_META_KEY;
  if (isMeta) return META_KEY_PATTERN.test(text.trim()) ? null : NOT_A_META_KEY;

  if (!file) return readJsonFile(Buffer.from(text, "base64").toString()) ? IN_BASE64 : NOT_A_WHOLE_FILE;
  const { type, client_email, private_key } = file;
  if (type !== "service_account" || !isFilled(client_email) || !isFilled(private_key)) return NOT_A_SERVICE_ACCOUNT;
  return private_key.startsWith(PRIVATE_KEY_START) ? null : NOT_A_SERVICE_ACCOUNT;
}

// The two parts of a Google key file that we use. The rest is not stored: the file also holds addresses, and we ask only
// Google's own ones
function keepUsedParts(text) {
  const { client_email, private_key } = JSON.parse(text);
  return JSON.stringify({ client_email, private_key });
}

// Get which keys are saved, only as an admin
export async function getOrganisationKeys(_req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(NOT_ALLOWED);
  const { data } = await res.locals.supabase.from(TABLE).select(COLUMNS).maybeSingle().throwOnError();
  res.json(toAnswer(data));
}

// Save or remove one key, only as an admin: { meta_key }, { google_ads_key } or { gemini_key }, null removes it. The others stay
export async function updateOrganisationKeys(req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(NOT_ALLOWED);
  const sent = KEY_NAMES.filter((name) => req.body[name] !== undefined);
  if (sent.length !== 1) return res.status(400).json({ error: "Send one key at a time." });

  const [name] = sent;
  const typed = req.body[name];
  const problem = typed === null ? null : findProblem(name, typed);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  let encrypted = null;
  if (typed !== null) {
    const key = name === "google_ads_key" ? keepUsedParts(typed) : typed.trim();
    encrypted = encryptText(key, await getOrganisationId(supabase));
  }

  // The database fills in the organisation, and changes only the column that is sent
  const { data } = await supabase
    .from(TABLE)
    .upsert({ [name]: encrypted }, { onConflict: "organisation_id" })
    .select(COLUMNS)
    .single()
    .throwOnError();
  res.json(toAnswer(data));
}
