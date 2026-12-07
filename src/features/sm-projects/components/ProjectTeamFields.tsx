import { ProjectManagerSelect } from "@/features/sm-projects/components/ProjectManagerSelect";
import { ProjectTeamMembersSelect } from "@/features/sm-projects/components/ProjectTeamMembersSelect";
import type { ProjectTeamFieldsProps } from "@/features/sm-projects/types/projectFormFields";

/** Manager picker plus team members (the manager is excluded from members). */
export function ProjectTeamFields({
  managerId,
  teamMemberIds,
  onManagerChange,
  onTeamMemberIdsChange,
  disabled,
  preload,
  seeds,
}: ProjectTeamFieldsProps) {
  return (
    <>
      <label className="block text-xs font-semibold text-muted-foreground">
        Manager
        <div className="mt-2">
          <ProjectManagerSelect
            value={managerId}
            onChange={onManagerChange}
            disabled={disabled}
            preload={preload}
            seedManager={seeds?.manager}
          />
        </div>
      </label>

      <ProjectTeamMembersSelect
        value={teamMemberIds}
        onChange={onTeamMemberIdsChange}
        excludeMemberIds={managerId ? [managerId] : []}
        disabled={disabled}
        preload={preload}
        seedMembers={seeds?.teamMembers ?? []}
      />
    </>
  );
}
