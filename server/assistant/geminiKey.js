import { decryptText } from "../lib/secretText";

// The same address is in the client, in constants/routes/settingsRoutes.js
const SETTINGS_LINK = "[Settings → Organisation](/team-portal/settings/organisation)";

// The Gemini key of the signed-in person's organisation. It is read with their own login, also for a client.
// A saved key without a `key` can't be decrypted
export async function readGeminiKey(supabase) {
  const { data } = await supabase
    .from("dc_organisation_keys")
    .select("organisation_id, gemini_key")
    .maybeSingle()
    .throwOnError();
  if (!data?.gemini_key) return { isSaved: false, key: null };
  return { isSaved: true, key: decryptText(data.gemini_key, data.organisation_id) };
}

// What Pulse answers without a key (`add`) and with one that does not work (`replace`). Only an admin can change it.
// member: null for a client
export function getKeyHelp(member) {
  if (member?.is_admin) {
    return {
      add: `To use the assistant, add your Gemini API key in ${SETTINGS_LINK}.`,
      replace: `The saved Gemini API key does not work. It may be wrong or expired. Replace it in ${SETTINGS_LINK}.`,
    };
  }
  if (member) {
    return {
      add: "The assistant needs a Gemini API key. Ask an admin to add it in Settings → Organisation.",
      replace: "The saved Gemini API key does not work. Ask an admin to replace it in Settings → Organisation.",
    };
  }
  return {
    add: "The assistant is not set up yet. Ask your agency to add its Gemini API key.",
    replace: "The assistant does not work right now. Ask your agency to replace its Gemini API key.",
  };
}

// An answer that we write ourselves, in the same shape as one of Gemini
export function answerWithText(text, onText) {
  onText(text);
  return { role: "model", parts: [{ text }] };
}
