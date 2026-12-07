import { DB } from "@/services/db";
import { resetProfilesForTeamMember } from "@/services/auth/profilesService";
import { supabase } from "@/services/supabaseClient";
import { fetchAdminTeamMembers } from "@/services/team/teamMembersService";

/** Thrown when delete is blocked by project / task / plan links. */
export class TeamMemberStillLinkedError extends Error {
  readonly code = "TEAM_MEMBER_STILL_LINKED";
  readonly name = "TeamMemberStillLinkedError";

  constructor() {
    super("This team member is still linked to projects, tasks, or plans. Reassign or remove those first.");
  }
}

export function isTeamMemberStillLinkedError(error: unknown): error is TeamMemberStillLinkedError {
  return error instanceof TeamMemberStillLinkedError;
}

/** Another admin, else the first other member by name. Required owner columns move to them. */
async function fetchFallbackTeamMemberId(excludeId: string): Promise<string> {
  const admins = await fetchAdminTeamMembers();
  const otherAdmin = admins.find((admin) => admin.id !== excludeId);
  if (otherAdmin) return otherAdmin.id;

  const { data, error } = await supabase
    .from(DB.TEAM_MEMBERS.TABLE)
    .select("id")
    .neq("id", excludeId)
    .order("member_name", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message ?? "Failed to find a replacement team member.");
  if (!data?.id) throw new Error("Add another team member first so ownership can be reassigned.");
  return data.id;
}

async function updateWhere(table: string, values: Record<string, unknown>, column: string, memberId: string) {
  const { error } = await supabase.from(table).update(values).eq(column, memberId);
  if (error) throw new Error(error.message ?? `Failed to update ${table}.`);
}

async function deleteWhere(table: string, column: string, memberId: string) {
  const { error } = await supabase.from(table).delete().eq(column, memberId);
  if (error) throw new Error(error.message ?? `Failed to clear ${table}.`);
}

const SEAT_TABLES = [
  DB.SM_PROJECT_TEAM_MEMBERS.TABLE,
  DB.DEV_PROJECT_TEAM_MEMBERS.TABLE,
  DB.OTHER_PROJECT_TEAM_MEMBERS.TABLE,
  DB.PRODUCTION_PLAN_TEAM_MEMBERS.TABLE,
];

/** Rows the member is linked to by a column, cleared (deleted) before removal. */
const LINKED_ROWS_TO_DELETE: Array<[table: string, column: string]> = [
  [DB.TASK_ASSIGNEES.TABLE, "team_member_id"],
  [DB.SUBTASK_ASSIGNEES.TABLE, "team_member_id"],
  [DB.TASK_MESSAGES.TABLE, "author_team_member_id"],
  [DB.PROJECT_MESSAGES.TABLE, "author_team_member_id"],
  [DB.POST_APPROVAL_REQUESTS.TABLE, "requested_by_team_member_id"],
];

/** End seats, deactivate managed work, and hand required owner columns to `fallbackId`. */
async function endTeamMemberAssignments(memberId: string): Promise<void> {
  const fallbackId = await fetchFallbackTeamMemberId(memberId);
  const endedAt = new Date().toISOString();

  for (const table of SEAT_TABLES) {
    const { error } = await supabase
      .from(table)
      .update({ ended_at: endedAt })
      .eq("member_id", memberId)
      .is("ended_at", null);
    if (error) throw new Error(error.message ?? `Failed to end assignments on ${table}.`);
  }

  const handOffs: Array<[table: string, values: Record<string, unknown>, column: string]> = [
    [DB.PROJECTS.TABLE, { is_active: false, manager_id: fallbackId }, "manager_id"],
    [DB.OTHER_PROJECTS.TABLE, { is_active: false, manager_id: fallbackId }, "manager_id"],
    [DB.DEV_PROJECTS.TABLE, { status: "inactive", manager_id: fallbackId }, "manager_id"],
    [DB.PRODUCTION_PLANS.TABLE, { manager_id: fallbackId }, "manager_id"],
    [DB.PRODUCTION_PLANS.TABLE, { shoot_incharge_id: null }, "shoot_incharge_id"],
    // leads.owner_id is required (FK restrict), so hand the leads over.
    [DB.LEADS.TABLE, { owner_id: fallbackId }, "owner_id"],
    [DB.TASKS.TABLE, { status: "completed", assigned_to_team_member_id: fallbackId }, "assigned_to_team_member_id"],
    [DB.TASKS.TABLE, { created_by_team_member_id: fallbackId }, "created_by_team_member_id"],
    [DB.SUBTASKS.TABLE, { status: "completed", assigned_to_team_member_id: fallbackId }, "assigned_to_team_member_id"],
    [DB.SUBTASKS.TABLE, { created_by_team_member_id: fallbackId }, "created_by_team_member_id"],
  ];
  for (const [table, values, column] of handOffs) await updateWhere(table, values, column, memberId);
  for (const [table, column] of LINKED_ROWS_TO_DELETE) await deleteWhere(table, column, memberId);
}

/** `force` ends assignments and hands off ownership first; otherwise a linked member throws `TeamMemberStillLinkedError`. */
export async function deleteTeamMember(memberId: string, options: { force?: boolean } = {}): Promise<void> {
  await resetProfilesForTeamMember(memberId).catch(() => {});

  if (options.force) {
    await endTeamMemberAssignments(memberId);
  } else {
    // Approval requests used ON DELETE RESTRICT; remove this member's rows first
    // (migration 085 also cascades for future deletes).
    await deleteWhere(DB.POST_APPROVAL_REQUESTS.TABLE, "requested_by_team_member_id", memberId);
  }

  const { error } = await supabase.from(DB.TEAM_MEMBERS.TABLE).delete().eq("id", memberId);
  if (error) {
    if (error.code === "23503") throw new TeamMemberStillLinkedError();
    throw new Error(error.message ?? "Failed to delete team member.");
  }
}

export async function deleteTeamMembersByIds(ids: string[]): Promise<void> {
  const unique = [...new Set(ids.filter(Boolean))];
  for (const id of unique) {
    await deleteTeamMember(id);
  }
}
