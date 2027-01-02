import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProjectFormGroup } from "@/components/projects/ProjectFormGroup";
import { ProjectMainFields } from "@/components/projects/ProjectMainFields";
import { ProjectStatusField } from "@/components/projects/ProjectStatusField";
import { FormSheet } from "@/components/shared/FormSheet";
import { DEV_PROJECT_LINK_FIELDS } from "@/constants/projects/devProjectLinkFields";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";
import { createDevProject, updateDevProject } from "@/services/projects/devProjectsService";
import { toDevProjectData, toDevProjectForm } from "@/utils/projects/devProjectForm";
import { hasRequiredProjectFields } from "@/utils/projects/projectForm";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// The live site, staging and repository in the form of a development project
function DevProjectLinkFields({ form, onChange, disabled }) {
  return DEV_PROJECT_LINK_FIELDS.map(({ field, label, placeholder }) => (
    <label key={field} className={FIELD_LABEL_CLASS}>
      {label}
      <input
        value={form[field]}
        onChange={(event) => onChange({ ...form, [field]: event.target.value })}
        className={formFieldClassName}
        placeholder={placeholder}
        disabled={disabled}
      />
    </label>
  ));
}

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
