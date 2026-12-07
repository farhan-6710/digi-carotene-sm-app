import { ProjectClientField } from "@/features/sm-projects/components/ProjectClientField";
import { ProjectDateFields } from "@/features/sm-projects/components/ProjectDateFields";
import { ProjectDialogBasicFields } from "@/features/sm-projects/components/ProjectDialogBasicFields";
import { ProjectDialogCommitFields } from "@/features/sm-projects/components/ProjectDialogCommitFields";
import { ProjectDialogSocialFields } from "@/features/sm-projects/components/ProjectDialogSocialFields";
import { ProjectTeamFields } from "@/features/sm-projects/components/ProjectTeamFields";
import type { ProjectDialogFullFieldsProps } from "@/features/sm-projects/types/projectDialog";
import { ActiveStatusSwitchField } from "@/shared/components/ActiveStatusSwitchField";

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
}: ProjectDialogFullFieldsProps) {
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
