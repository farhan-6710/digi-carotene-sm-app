import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProjectMainFields } from "@/components/projects/ProjectMainFields";
import { ProjectStatusField } from "@/components/projects/ProjectStatusField";
import { FormSheet } from "@/components/shared/FormSheet";
import { createOtherProject, updateOtherProject } from "@/services/projects/otherProjectsService";
import { toOtherProjectData, toOtherProjectForm } from "@/utils/projects/otherProjectFormUtils";
import { hasRequiredProjectFields } from "@/utils/projects/projectFormUtils";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits an other project. project: null adds a new one
export function OtherProjectFormSheet({ project, onClose }) {
  const queryClient = useQueryClient();
  const [savedForm] = useState(() => toOtherProjectForm(project));
  const [form, setForm] = useState(savedForm);

  // Update the project, or add a new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationFn: () => (project ? updateOtherProject(project.id, toOtherProjectData(form)) : createOtherProject(toOtherProjectData(form))),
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
      title={project ? "Edit project" : "Add project"}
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
        namePlaceholder="e.g. Brand photo shoot"
        hasDescription
        disabled={isSaving}
      />
      {project ? (
        <ProjectStatusField
          statuses={["active", "inactive"]}
          value={form.isActive ? "active" : "inactive"}
          savedValue={savedForm.isActive ? "active" : "inactive"}
          onChange={(status) => setForm({ ...form, isActive: status === "active" })}
          disabled={isSaving}
        />
      ) : null}
    </FormSheet>
  );
}
