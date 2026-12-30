import { getAdmins, isLastAdmin, LAST_ADMIN } from "../lib/admins";
import { handOverTasks } from "../lib/tasks/handOverTasks";
import { emailNewOwners } from "../lib/emails/leadEmails";
import { getOrganisationId } from "../lib/organisation";
import { isAdmin } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

// Seats on projects and plans. A seat is active while ended_at is null
const SEAT_TABLES = [
  "dc_sm_project_team_members",
  "dc_dev_project_team_members",
  "dc_other_project_team_members",
  "dc_production_plan_team_members",
];

// What someone else takes over: [table, column that names the member, values to save]
const toHandOffs = (newOwnerId) => [
  ["dc_sm_projects", "manager_id", { is_active: false, manager_id: newOwnerId }],
  ["dc_other_projects", "manager_id", { is_active: false, manager_id: newOwnerId }],
  ["dc_dev_projects", "manager_id", { status: "inactive", manager_id: newOwnerId }],
  ["dc_production_plans", "manager_id", { manager_id: newOwnerId }],
  ["dc_production_plans", "shoot_incharge_id", { shoot_incharge_id: null }],
  ["dc_tasks", "created_by_team_member_id", { created_by_team_member_id: newOwnerId }],
];

// What goes with the member: [table, column that names the member]
const APPROVAL_REQUESTS = ["dc_post_approval_requests", "requested_by_team_member_id"];
const ROWS_TO_DELETE = [
  ["dc_task_assignees", "team_member_id"],
  ["dc_task_comments", "author_team_member_id"],
  APPROVAL_REQUESTS,
];

// Who takes over: another admin, else the first other member by name
async function findNewOwnerId(supabase, memberId) {
  const admins = await getAdmins(supabase);
  const otherAdmin = admins.find((admin) => admin.id !== memberId);
  if (otherAdmin) return otherAdmin.id;

  const { data: members } = await supabase
    .from("dc_team_members")
    .select("id")
    .neq("id", memberId)
    .order("member_name")
    .limit(1)
    .throwOnError();
  return members[0]?.id;
}

// Give their leads to the new owner, who gets an email. Not for leads in the bin
async function handOverLeads(locals, memberId, newOwnerId) {
  const { data: leads } = await locals.supabase
    .from("dc_leads")
    .update({ owner_id: newOwnerId })
    .eq("owner_id", memberId)
    .select("deleted_at")
    .throwOnError();
  if (leads.some((lead) => !lead.deleted_at)) emailNewOwners(locals, [newOwnerId], "gave you new leads");
}

// End the member's seats, hand over their work and delete what is only theirs. Each step waits for the one before
async function endWork(locals, memberId, newOwnerId) {
  const { supabase } = locals;
  const ended_at = new Date().toISOString();
  for (const table of SEAT_TABLES) {
    await supabase.from(table).update({ ended_at }).eq("member_id", memberId).is("ended_at", null).throwOnError();
  }
  for (const [table, column, values] of toHandOffs(newOwnerId)) {
    await supabase.from(table).update(values).eq(column, memberId).throwOnError();
  }
  await handOverLeads(locals, memberId, newOwnerId);
  await handOverTasks(supabase, memberId, newOwnerId);
  for (const [table, column] of ROWS_TO_DELETE) {
    await supabase.from(table).delete().eq(column, memberId).throwOnError();
  }
}

// Delete a team member, only as an admin. When they still have work, the answer has the code TEAM_MEMBER_STILL_LINKED;
// ?force=true ends and hands over that work first
export async function deleteTeamMember(req, res) {
  const { supabase } = res.locals;
  const { id } = req.params;

  // Both checks come before anything changes
  if (!(await isAdmin(res.locals))) return res.status(403).json({ error: "Only an admin can delete a team member." });
  if (await isLastAdmin(supabase, id)) {
    return res.status(409).json({ error: LAST_ADMIN });
  }

  // Read now: an admin who deletes themselves has no organisation afterwards
  res.locals.organisationId = await getOrganisationId(supabase);
  if (req.query.force === "true") {
    const newOwnerId = await findNewOwnerId(supabase, id);
    if (!newOwnerId) {
      return res.status(409).json({ error: "Add another team member first so ownership can be reassigned." });
    }
    await endWork(res.locals, id, newOwnerId);
    tellOrganisation(res.locals, "tasks-changed"); // their tasks were handed over
  } else {
    // Approval requests would block the delete
    const [table, column] = APPROVAL_REQUESTS;
    await supabase.from(table).delete().eq(column, id).throwOnError();
  }

  const { data, error } = await supabase.from("dc_team_members").delete().eq("id", id).select("id");
  if (error?.code === "23503") {
    return res.status(409).json({
      code: "TEAM_MEMBER_STILL_LINKED",
      error: "This team member is still linked to projects, tasks, or plans. Reassign or remove those first.",
    });
  }
  if (error) throw error;
  if (!data.length) return res.status(404).json({ error: "Team member not found." });
  tellOrganisation(res.locals, "tasks-changed"); // the database takes them off every task
  res.json({ success: true });
}
