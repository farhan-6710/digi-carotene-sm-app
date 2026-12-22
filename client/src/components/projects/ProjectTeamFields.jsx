import { useQuery } from "@tanstack/react-query";

import { ProjectManagerSelect } from "@/components/projects/ProjectManagerSelect";
import { ProjectTeamMembersSelect } from "@/components/projects/ProjectTeamMembersSelect";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTeamMembersByIds } from "@/services/team/teamMembersService";

// The manager and the team members of a project. The manager cannot also be a team member.
// project: the saved project, or null for a new one
export function ProjectTeamFields({
  project,
  managerId,
  teamMemberIds,
  onManagerChange,
  onTeamMemberIdsChange,
  disabled,
}) {
  // Fetch the names of the saved team members, also those missing from the list to pick from.
  // Only for the names: when this fails, the form still holds every id, so saving drops nobody
  const savedMemberIds = project?.team_member_ids ?? [];
  const savedMembers = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_NAMES(savedMemberIds),
    queryFn: () => fetchTeamMembersByIds(savedMemberIds),
  });

  return (
    <>
      <label className="block text-xs font-semibold text-muted-foreground">
        Manager
        <div className="mt-2">
          <ProjectManagerSelect
            value={managerId}
            onChange={onManagerChange}
            disabled={disabled}
            preload
            seedManager={project?.team_members}
          />
        </div>
      </label>

      <ProjectTeamMembersSelect
        value={teamMemberIds}
        onChange={onTeamMemberIdsChange}
        excludeMemberIds={managerId ? [managerId] : []}
        disabled={disabled}
        preload
        seedMembers={savedMembers.data}
      />
    </>
  );
}
