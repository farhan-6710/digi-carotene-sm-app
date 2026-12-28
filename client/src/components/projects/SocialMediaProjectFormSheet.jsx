import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PromisedPostsFields } from "@/components/projects/PromisedPostsFields";
import { ProjectFormGroup } from "@/components/projects/ProjectFormGroup";
import { ProjectMainFields } from "@/components/projects/ProjectMainFields";
import { ProjectSocialFields } from "@/components/projects/ProjectSocialFields";
import { ProjectStatusField } from "@/components/projects/ProjectStatusField";
import { FormSheet } from "@/components/shared/FormSheet";
import { createProject, updateProject } from "@/services/projects/projectsService";
import { hasRequiredProjectFields, toProjectData, toProjectForm } from "@/utils/projects/projectFormUtils";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits a social media project. project: null adds a new one
export function SocialMediaProjectFormSheet({ project, onClose }) {
  const queryClient = useQueryClient();
  const [savedForm] = useState(() => toProjectForm(project));
  const [form, setForm] = useState(savedForm);

  // Update the project, or add a new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationFn: () => (project ? updateProject(project.id, toProjectData(form)) : createProject(toProjectData(form))),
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
      title={project ? "Edit project" : "Add social media project"}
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
        namePlaceholder="e.g. Summer campaign"
        disabled={isSaving}
      />
      <ProjectFormGroup title="Promised posts per month" description="See under Promised posts how many are done each month.">
        <PromisedPostsFields form={form} onChange={setForm} disabled={isSaving} />
      </ProjectFormGroup>
      <ProjectFormGroup title="Social links">
        <ProjectSocialFields form={form} onChange={setForm} disabled={isSaving} />
      </ProjectFormGroup>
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
