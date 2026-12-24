import { randomUUID } from "node:crypto";

import { PLAN_NOT_FOUND } from "../lib/planColumns";
import { getTeamMember } from "../lib/signedInUser";

const NOT_ALLOWED = { error: "You don't have permission to do that." };

// Give the token of a project's share link, for an admin or its manager
export async function createProjectShareLink(req, res) {
  await createShareLink("dc_sm_projects", { error: "Project not found." }, req, res);
}

// Give the token of a production plan's share link, for an admin or its manager
export async function createPlanShareLink(req, res) {
  await createShareLink("dc_production_plans", PLAN_NOT_FOUND, req, res);
}

// The token is made once and then stays the same, so links that were sent out keep working
async function createShareLink(table, notFound, req, res) {
  const { supabase } = res.locals;
  const { id } = req.params;
  const findRow = () =>
    supabase.from(table).select("manager_id, share_token").eq("id", id).maybeSingle().throwOnError();

  const { data: row } = await findRow();
  if (!row) return res.status(404).json(notFound);

  // The same rule as the button (client/src/utils/share/shareAccess.js)
  const member = await getTeamMember(res.locals);
  const canShare = member && (member.team_role === "admin" || member.id === row.manager_id);
  if (!canShare) return res.status(403).json(NOT_ALLOWED);
  if (row.share_token) return res.json({ share_token: row.share_token });

  // Save a token only while there is none, then read it again: two people at the same moment get the same link
  await supabase.from(table).update({ share_token: randomUUID() }).eq("id", id).is("share_token", null).throwOnError();
  const { data: saved } = await findRow();
  if (!saved?.share_token) return res.status(403).json(NOT_ALLOWED);
  res.json({ share_token: saved.share_token });
}
