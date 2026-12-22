import { ProjectClientField } from "@/components/projects/ProjectClientField";
import { ProjectDateFields } from "@/components/projects/ProjectDateFields";
import { ProjectDialogBasicFields } from "@/components/projects/ProjectDialogBasicFields";
import { ProjectDialogCommitFields } from "@/components/projects/ProjectDialogCommitFields";
import { ProjectDialogSocialFields } from "@/components/projects/ProjectDialogSocialFields";
import { ProjectTeamFields } from "@/components/projects/ProjectTeamFields";
import { ActiveStatusSwitchField } from "@/components/shared/ActiveStatusSwitchField";

export function ProjectDialogFullFields({
  open,
  isEditing,
  values,
  formSeeds,
  onFieldChange,
  onClientChange,
  onManagerChange,
  onTeamMemberIdsChange,
  onActiveChange,
  disabled,
}) {
  return (
    <>
      <ProjectDialogBasicFields
        values={values}
        onFieldChange={onFieldChange}
        disabled={disabled}
      />

      <ProjectClientField
        value={values.clientId}
        onChange={onClientChange}
        disabled={disabled}
        preload={open}
        seedClient={formSeeds?.client}
        placeholder="e.g. Bloom Skincare"
      />

      <ProjectDialogSocialFields
        values={values}
        onFieldChange={onFieldChange}
        disabled={disabled}
      />

      <ProjectTeamFields
        managerId={values.managerId}
        teamMemberIds={values.teamMemberIds}
        onManagerChange={onManagerChange}
        onTeamMemberIdsChange={onTeamMemberIdsChange}
        disabled={disabled}
        preload={open}
        seeds={formSeeds}
      />

      <ProjectDateFields
        startDate={values.startDate}
        etaDate={values.etaDate}
        onChange={onFieldChange}
        disabled={disabled}
      />

      <ProjectDialogCommitFields
        values={values}
        onFieldChange={onFieldChange}
        disabled={disabled}
      />

      {isEditing ? (
        <ActiveStatusSwitchField
          entityLabel="project"
          checked={values.isActive}
          onCheckedChange={onActiveChange}
          disabled={disabled}
        />
      ) : null}
    </>
  );
}
