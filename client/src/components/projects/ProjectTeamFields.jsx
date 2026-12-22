import { ProjectManagerSelect } from "@/components/projects/ProjectManagerSelect";
import { ProjectTeamMembersSelect } from "@/components/projects/ProjectTeamMembersSelect";

/** Manager picker plus team members (the manager is excluded from members). */
export function ProjectTeamFields({
  managerId,
  teamMemberIds,
  onManagerChange,
  onTeamMemberIdsChange,
  disabled,
  preload,
  seeds,
}) {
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
