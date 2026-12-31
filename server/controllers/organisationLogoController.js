import { getLogoType } from "../lib/files/fileTypes";
import { hasBytes, MB } from "../lib/files/readUpload";
import { getOrganisationId } from "../lib/organisation";
import { isAdmin } from "../lib/signedInUser";

export const MAX_LOGO_BYTES = MB;
export const LOGO_BUCKET = "organisation-logos";
const ONLY_ADMINS = { error: "Only an admin can change the logo." };

// Answers { logo_url }, or null when nothing was saved
async function saveLogoUrl(supabase, organisationId, logo_url) {
  const { data } = await supabase
    .from("dc_organisations")
    .update({ logo_url })
    .eq("id", organisationId)
    .select("logo_url")
    .maybeSingle()
    .throwOnError();
  return data;
}

function answerStorageError(res, error) {
  console.error(`The logo was not changed in storage: ${error.message}`);
  res.status(502).json({ error: "The logo could not be changed. Try again." });
}

// Save the logo, only as an admin. Every organisation has one file, which a new logo replaces. Its public address gets
// another ending each time, so that nobody sees the old one from their browser's memory
export async function updateOrganisationLogo(req, res) {
  const contentType = hasBytes(req.body) && getLogoType(req.body);
  if (!contentType) return res.status(400).json({ error: "Choose a PNG, JPG or WebP picture." });
  if (!(await isAdmin(res.locals))) return res.status(403).json(ONLY_ADMINS);

  const { supabase } = res.locals;
  const organisationId = await getOrganisationId(supabase);
  const bucket = supabase.storage.from(LOGO_BUCKET);
  const { error } = await bucket.upload(organisationId, req.body, { contentType, upsert: true });
  if (error) return answerStorageError(res, error);

  const { publicUrl } = bucket.getPublicUrl(organisationId).data;
  const saved = await saveLogoUrl(supabase, organisationId, `${publicUrl}?v=${Date.now()}`);
  if (!saved) return res.status(404).json({ error: "Your organisation was not found." });
  res.json(saved);
}

// Remove the logo, only as an admin. The file goes first: when the address then stays, the first letter of the name shows
// instead, and removing it again finishes the work
export async function deleteOrganisationLogo(_req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(ONLY_ADMINS);

  const { supabase } = res.locals;
  const organisationId = await getOrganisationId(supabase);
  const { error } = await supabase.storage.from(LOGO_BUCKET).remove([organisationId]);
  if (error) return answerStorageError(res, error);

  const saved = await saveLogoUrl(supabase, organisationId, null);
  if (!saved) return res.status(404).json({ error: "Your organisation was not found." });
  res.json(saved);
}
