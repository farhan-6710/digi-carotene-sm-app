import { useQuery } from "@tanstack/react-query";

import { ProjectManagerSelect } from "@/components/projects/ProjectManagerSelect";
import { ProjectTeamMembersSelect } from "@/components/projects/ProjectTeamMembersSelect";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTeamMembersByIds } from "@/services/team/teamMembersService";
import { withManager } from "@/utils/projects/projectForm";

// The manager and the team members in a project form. The manager cannot also be a team member.
// project: the saved project, or null for a new one
export function ProjectTeamFields({ project, form, onChange, disabled }) {
  // Fetch the names of the saved team members, also those missing from the list to pick from.
  // Only for the names: when this fails, the form still holds every id, so saving drops nobody
  const savedMemberIds = project?.team_member_ids ?? [];
  const savedMembers = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_NAMES(savedMemberIds),
    queryFn: () => fetchTeamMembersByIds(savedMemberIds),
  });

  return (
    <>
      <label className={FIELD_LABEL_CLASS}>
        Manager *
        <div className="mt-2">
          <ProjectManagerSelect
            value={form.managerId}
            onChange={(managerId) => onChange(withManager(form, managerId))}
            disabled={disabled}
            seedManager={project?.team_members}
          />
        </div>
      </label>

      <ProjectTeamMembersSelect
        value={form.teamMemberIds}
        onChange={(teamMemberIds) => onChange({ ...form, teamMemberIds })}
        excludeMemberIds={form.managerId ? [form.managerId] : []}
        disabled={disabled}
        seedMembers={savedMembers.data}
      />
    </>
  );
}
