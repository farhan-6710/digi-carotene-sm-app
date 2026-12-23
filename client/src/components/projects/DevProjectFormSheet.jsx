import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { DevProjectLinkFields } from "@/components/projects/DevProjectLinkFields";
import { ProjectFormGroup } from "@/components/projects/ProjectFormGroup";
import { ProjectMainFields } from "@/components/projects/ProjectMainFields";
import { ProjectStatusField } from "@/components/projects/ProjectStatusField";
import { FormSheet } from "@/components/shared/FormSheet";
import { createDevProject, updateDevProject } from "@/services/projects/devProjectsService";
import { toDevProjectData, toDevProjectForm } from "@/utils/projects/devProjectFormUtils";
import { hasRequiredProjectFields } from "@/utils/projects/projectFormUtils";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits a development project. project: null adds a new one
export function DevProjectFormSheet({ project, onClose }) {
  const queryClient = useQueryClient();
  const [savedForm] = useState(() => toDevProjectForm(project));
  const [form, setForm] = useState(savedForm);

  // Update the project, or add a new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationFn: () => (project ? updateDevProject(project.id, toDevProjectData(form)) : createDevProject(toDevProjectData(form))),
    onSuccess: () => {
      showToast("success", `"${form.projectName.trim()}" ${project ? "saved" : "added"}.`);
      refreshProjects(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <FormSheet
      title={project ? "Edit project" : "Add development project"}
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={isSaving}
      canSave={hasRequiredProjectFields(form)}
      saveLabel={project ? "Save" : "Add project"}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <ProjectMainFields
        project={project}
        form={form}
        onChange={setForm}
        namePlaceholder="e.g. New website"
        hasDescription
        disabled={isSaving}
      />
      <ProjectFormGroup title="Links">
        <DevProjectLinkFields form={form} onChange={setForm} disabled={isSaving} />
      </ProjectFormGroup>
      {project ? (
        <ProjectStatusField
          statuses={["active", "inactive", "completed"]}
          value={form.status}
          savedValue={savedForm.status}
          onChange={(status) => setForm({ ...form, status })}
          disabled={isSaving}
        />
      ) : null}
    </FormSheet>
  );
}
