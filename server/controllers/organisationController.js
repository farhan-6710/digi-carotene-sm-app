import { cleanEmail, cleanText } from "../lib/cleanText";
import { isFilled } from "../lib/isFilled";
import { isEmail } from "../lib/emailAndPhone";
import { getOrganisationId } from "../lib/organisation";
import { isAdmin } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

const TABLE = "dc_organisations";
const COLUMNS = "id, organisation_name, email, phone, whatsapp, address, working_hours, logo_url";

const NAME_REQUIRED = "Organisation name is required.";
const NOT_FOUND = { error: "Your organisation was not found." };

// Create an organisation: { organisation_name, member_name }. The signed-in person becomes its admin. One database
// function does it all, and refuses someone who belongs to an organisation already
export async function createOrganisation(req, res) {
  const { organisation_name, member_name } = req.body;
  if (!isFilled(organisation_name)) return res.status(400).json({ error: NAME_REQUIRED });
  if (!isFilled(member_name)) return res.status(400).json({ error: "Your name is required." });

  const { data: id } = await res.locals.supabase
    .rpc("dc_create_organisation", {
      p_organisation_name: organisation_name.trim(),
      p_member_name: member_name.trim(),
    })
    .throwOnError();
  res.status(201).json({ id });
}

// Get the organisation of the signed-in person, with its contact details. For the team and for clients
export async function getOrganisation(_req, res) {
  const { data } = await res.locals.supabase.from(TABLE).select(COLUMNS).maybeSingle().throwOnError();
  if (!data) return res.status(404).json(NOT_FOUND);
  res.json(data);
}

// Update the name and the contact details, only as an admin
export async function updateOrganisation(req, res) {
  if (!(await isAdmin(res.locals))) {
    return res.status(403).json({ error: "Only an admin can change the organisation." });
  }
  const { organisation_name, email, phone, whatsapp, address, working_hours } = req.body;
  if (!isFilled(organisation_name)) return res.status(400).json({ error: NAME_REQUIRED });
  if (isFilled(email) && !isEmail(email)) return res.status(400).json({ error: "Enter a valid email address." });

  const { supabase } = res.locals;
  const { data } = await supabase
    .from(TABLE)
    .update({
      organisation_name: organisation_name.trim(),
      email: cleanEmail(email),
      phone: cleanText(phone),
      whatsapp: cleanText(whatsapp),
      address: cleanText(address),
      working_hours: cleanText(working_hours),
    })
    .eq("id", await getOrganisationId(supabase))
    .select(COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(NOT_FOUND);
  res.json(data);
}

// Delete the organisation with everything in it, only as an admin: { organisation_name }. One database function does it
// all, and checks the name, which must be exactly the same
export async function deleteOrganisation(req, res) {
  if (!(await isAdmin(res.locals))) {
    return res.status(403).json({ error: "Only an admin can delete the organisation." });
  }
  const { organisation_name } = req.body;
  if (!isFilled(organisation_name)) return res.status(400).json({ error: NAME_REQUIRED });

  const { supabase } = res.locals;
  // Read now: afterwards nobody has this organisation, and its open screens still have to close
  res.locals.organisationId = await getOrganisationId(supabase);
  await supabase.rpc("dc_delete_organisation", { p_organisation_name: organisation_name }).throwOnError();
  tellOrganisation(res.locals, "roles-changed");
  res.json({ success: true });
}
