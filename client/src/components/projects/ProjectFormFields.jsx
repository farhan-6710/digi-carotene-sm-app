import { ProjectClientField } from "@/components/projects/ProjectClientField";
import { ProjectCommitFields } from "@/components/projects/ProjectCommitFields";
import { ProjectDateFields } from "@/components/projects/ProjectDateFields";
import { ProjectNameField } from "@/components/projects/ProjectNameField";
import { ProjectSocialFields } from "@/components/projects/ProjectSocialFields";
import { ProjectTeamFields } from "@/components/projects/ProjectTeamFields";
import { ActiveStatusSwitchField } from "@/components/shared/ActiveStatusSwitchField";
import { withManager } from "@/utils/projects/projectFormUtils";

// The fields of a social media project. The active switch shows only for a saved project
export function ProjectFormFields({ project, form, setForm, isSaving }) {
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  return (
    <>
      <ProjectNameField
        value={form.projectName}
        onFieldChange={changeField}
        placeholder="e.g. Summer Campaign"
        disabled={isSaving}
      />
      <ProjectClientField
        value={form.clientId}
        onFieldChange={changeField}
        savedClient={project?.clients}
        placeholder="e.g. Bloom Skincare"
        disabled={isSaving}
      />
      <ProjectSocialFields values={form} onFieldChange={changeField} disabled={isSaving} />
      <ProjectTeamFields
        project={project}
        managerId={form.managerId}
        teamMemberIds={form.teamMemberIds}
        onManagerChange={(managerId) => setForm((current) => withManager(current, managerId))}
        onTeamMemberIdsChange={(teamMemberIds) => changeField("teamMemberIds", teamMemberIds)}
        disabled={isSaving}
      />
      <ProjectDateFields
        startDate={form.startDate}
        etaDate={form.etaDate}
        onChange={changeField}
        disabled={isSaving}
      />
      <ProjectCommitFields values={form} onFieldChange={changeField} disabled={isSaving} />
      {project ? (
        <ActiveStatusSwitchField
          entityLabel="project"
          checked={form.isActive}
          onCheckedChange={(isActive) => changeField("isActive", isActive)}
          disabled={isSaving}
        />
      ) : null}
    </>
  );
}
