import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProjectClientField } from "@/components/projects/ProjectClientField";
import { ProjectDateFields } from "@/components/projects/ProjectDateFields";
import { ProjectDescriptionField } from "@/components/projects/ProjectDescriptionField";
import { ProjectFormFooter } from "@/components/projects/ProjectFormFooter";
import { ProjectNameField } from "@/components/projects/ProjectNameField";
import { ProjectTeamFields } from "@/components/projects/ProjectTeamFields";
import { ActiveStatusSwitchField } from "@/components/shared/ActiveStatusSwitchField";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { createOtherProject, updateOtherProject } from "@/services/projects/otherProjectsService";
import { toOtherProjectData, toOtherProjectForm } from "@/utils/projects/otherProjectFormUtils";
import { hasRequiredProjectFields, withManager } from "@/utils/projects/projectFormUtils";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside OtherProjectFormDialog. project: null adds a new one
export function OtherProjectForm({ project, onClose, onDelete }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toOtherProjectForm(project));
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Update the project, or add a new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => {
      const data = toOtherProjectData(form);
      return project ? updateOtherProject(project.id, data) : createOtherProject(data);
    },
    onSuccess: () => {
      showToast("success", `"${form.projectName.trim()}" ${project ? "updated" : "added"} successfully.`);
      refreshProjects(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{project ? "Edit Other Project" : "Add Other Project"}</DialogTitle>
        <DialogDescription>Link a client, assign a manager, and set start / ETA dates.</DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
        <ProjectNameField
          value={form.projectName}
          onFieldChange={changeField}
          placeholder="e.g. Brand Photoshoot Pack"
          disabled={isSaving}
        />
        <ProjectClientField
          value={form.clientId}
          onFieldChange={changeField}
          savedClient={project?.clients}
          placeholder="Select client"
          disabled={isSaving}
        />
        <ProjectTeamFields
          project={project}
          managerId={form.managerId}
          teamMemberIds={form.teamMemberIds}
          onManagerChange={(managerId) => setForm((current) => withManager(current, managerId))}
          onTeamMemberIdsChange={(teamMemberIds) => changeField("teamMemberIds", teamMemberIds)}
          disabled={isSaving}
        />
        <ProjectDescriptionField value={form.description} onFieldChange={changeField} disabled={isSaving} />
        <ProjectDateFields
          startDate={form.startDate}
          etaDate={form.etaDate}
          onChange={changeField}
          disabled={isSaving}
        />
        {project ? (
          <ActiveStatusSwitchField
            entityLabel="project"
            checked={form.isActive}
            onCheckedChange={(isActive) => changeField("isActive", isActive)}
            disabled={isSaving}
          />
        ) : null}
      </div>

      <ProjectFormFooter
        isSaving={isSaving}
        canSave={hasRequiredProjectFields(form)}
        onSave={() => saveMutation.mutate()}
        onDelete={project ? onDelete : undefined}
      />
    </>
  );
}
