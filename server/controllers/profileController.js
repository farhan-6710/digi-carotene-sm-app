const ORGANISATION = "organisation:dc_organisations ( id, organisation_name, logo_url )";
const COLUMNS = `id, role, client_id, team_member_id, is_app_owner,
  team_members:dc_team_members ( role:dc_roles ( id, name, is_admin, permissions ), ${ORGANISATION} ),
  clients:dc_clients ( is_active, ${ORGANISATION} )`;

// What someone without a portal gets
const NO_ACCESS = { role: "user", client_id: null, access: null, organisation: null };

// What a team member may do. Without a role that is nothing
const toAccess = ({ role }) => ({
  role_id: role?.id ?? null,
  role_name: role?.name ?? null,
  is_admin: role?.is_admin ?? false,
  permissions: role?.permissions ?? {},
});

// True when the organisation of this person is paused. The database then hides their team member or client from them,
// so it is only asked when that row is missing
async function isOrganisationPaused(supabase, { team_member_id, client_id, team_members, clients }) {
  const isRowMissing = (team_member_id && !team_members) || (client_id && !clients);
  if (!isRowMissing) return false;
  const { data } = await supabase.rpc("dc_is_organisation_paused").throwOnError();
  return data;
}

// Get the signed-in user's profile, which says what portal they may open. `access` says what a team member may do,
// and is null for everyone else. While their organisation is paused nobody of it has a portal
export async function getProfile(_req, res) {
  const { supabase, userId } = res.locals;
  const { data } = await supabase.from("dc_profiles").select(COLUMNS).eq("id", userId).maybeSingle().throwOnError();
  if (!data) return res.status(404).json({ error: "Your profile was not found." });

  const { team_members, clients, ...profile } = data;
  const is_organisation_paused = await isOrganisationPaused(supabase, data);
  if (is_organisation_paused) {
    return res.json({ ...profile, ...NO_ACCESS, team_member_id: null, is_organisation_paused });
  }
  // An inactive client has no portal. The database may hide its row, so a client that is not there counts as inactive
  if (profile.role === "client" && !clients?.is_active) {
    return res.json({ ...profile, ...NO_ACCESS, is_organisation_paused });
  }
  res.json({
    ...profile,
    access: team_members && toAccess(team_members),
    organisation: (team_members ?? clients)?.organisation ?? null,
    is_organisation_paused,
  });
}
