import { providerError } from "../lib/providerError";
import { decryptText } from "../lib/secretText";

// The key of the signed-in person's organisation for this platform, such as "instagram". It is read with their own login,
// also for a client, and the database shows only the row of their organisation
export async function readKey(supabase, platform) {
  const isGoogle = platform === "google_ads";
  const column = isGoogle ? "google_ads_key" : "meta_key";
  const provider = isGoogle ? "Google Ads" : "Meta";

  const { data } = await supabase.from("dc_organisation_keys").select(`organisation_id, ${column}`).maybeSingle().throwOnError();
  if (!data?.[column]) throw providerError(`Add your ${provider} key in Settings → Organisation first.`);

  const key = decryptText(data[column], data.organisation_id);
  if (!key) throw providerError(`The ${provider} key can't be read. Replace it in Settings → Organisation.`);
  return key;
}
