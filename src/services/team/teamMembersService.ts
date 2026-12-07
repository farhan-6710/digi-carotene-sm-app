import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { teamMemberSaveError, toTeamMemberColumns } from "@/services/team/teamMemberMappers";
import { linkProfileByEmail } from "@/services/auth/profilesService";
import { isProjectManagerRole } from "@/features/team-management/constants/teamMemberRoles";
import type { TeamMember, CreateTeamMemberInput, UpdateTeamMemberInput } from "@/features/team-management/types/types";
import { mapDbRowToTeamMember } from "@/features/team-management/utils/teamMemberDb";

export async function fetchTeamMembers(): Promise<TeamMember[]> {
  const { data, error } = await supabase
    .from(DB.TEAM_MEMBERS.TABLE)
    .select(DB.TEAM_MEMBERS.SELECT)
    .order("member_name", { ascending: true });

  if (error) throw error;

  return (data ?? []).map((row) => mapDbRowToTeamMember(row));
}

export async function fetchTeamMemberById(
  memberId: string,
): Promise<TeamMember | null> {
  const { data, error } = await supabase
    .from(DB.TEAM_MEMBERS.TABLE)
    .select(DB.TEAM_MEMBERS.SELECT)
    .eq("id", memberId)
    .maybeSingle();

  if (error) throw error;

  return data ? mapDbRowToTeamMember(data) : null;
}

export async function fetchTeamMembersByIds(
  memberIds: string[],
): Promise<TeamMember[]> {
  if (memberIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from(DB.TEAM_MEMBERS.TABLE)
    .select(DB.TEAM_MEMBERS.SELECT)
    .in("id", memberIds);

  if (error) throw error;

  return (data ?? []).map((row) => mapDbRowToTeamMember(row));
}

export async function fetchProjectManagers(): Promise<TeamMember[]> {
  const members = await fetchTeamMembers();
  return members.filter((member) => isProjectManagerRole(member.team_role));
}

export async function fetchAdminTeamMembers(): Promise<
  Pick<TeamMember, "id" | "member_name">[]
> {
  const { data, error } = await supabase
    .from(DB.TEAM_MEMBERS.TABLE)
    .select("id, member_name")
    .eq("team_role", "admin")
    .order("member_name", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    member_name: row.member_name,
  }));
}

/** Ensures every admin is included in project extra-team assignments. */
export async function withAdminTeamMemberIds(
  teamMemberIds: string[],
): Promise<string[]> {
  const admins = await fetchAdminTeamMembers();
  return [...new Set([...teamMemberIds, ...admins.map((admin) => admin.id)])];
}

export async function createTeamMember(
  input: CreateTeamMemberInput,
): Promise<TeamMember> {
  const { data, error } = await supabase
    .from(DB.TEAM_MEMBERS.TABLE)
    .insert(toTeamMemberColumns(input))
    .select(DB.TEAM_MEMBERS.SELECT)
    .single();

  if (error) throw teamMemberSaveError(error);

  await linkProfileByEmail(input.email).catch(() => {});

  return mapDbRowToTeamMember(data);
}

export async function updateTeamMember(
  memberId: string,
  input: UpdateTeamMemberInput,
): Promise<TeamMember> {
  const { data, error } = await supabase
    .from(DB.TEAM_MEMBERS.TABLE)
    .update(toTeamMemberColumns(input))
    .eq("id", memberId)
    .select(DB.TEAM_MEMBERS.SELECT)
    .single();

  if (error) throw teamMemberSaveError(error);

  await linkProfileByEmail(input.email).catch(() => {});

  return mapDbRowToTeamMember(data);
}
