import { getAllRows } from "../lib/getAllRows";
import { tellOrganisation } from "../lib/tellOrganisation";

// For everyone but the owner of the app these addresses do not exist. The database decides who that is
const NOT_FOUND = { error: "This address does not exist." };

// Get all organisations with their number of people and clients, for the owner of the app
export async function getOrganisations(_req, res) {
  const organisations = await getAllRows(
    res.locals.supabase.rpc("dc_fetch_organisations").order("created_at").order("id"),
  );
  // The owner always gets their own one
  if (!organisations.length) return res.status(404).json(NOT_FOUND);
  res.json(organisations);
}

// Pause or open an organisation: { is_active }. Its own people see the change at once
export async function updateOrganisationStatus(req, res) {
  const { is_active } = req.body;
  if (typeof is_active !== "boolean") return res.status(400).json({ error: "Choose if the organisation is active." });

  const { id } = req.params;
  const { data: isSaved } = await res.locals.supabase
    .rpc("dc_set_organisation_active", { p_organisation_id: id, p_is_active: is_active })
    .throwOnError();
  if (!isSaved) return res.status(404).json(NOT_FOUND);
  tellOrganisation({ organisationId: id }, "roles-changed");
  res.json({ success: true });
}
