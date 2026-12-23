import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProjectSocialFields } from "@/components/projects/ProjectSocialFields";
import { FormSheet } from "@/components/shared/FormSheet";
import { updateProjectSocials } from "@/services/projects/projectsService";
import { toSocialsData, toSocialsForm } from "@/utils/projects/projectFormUtils";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// Edits only the social links of a project, for those who may change nothing else
export function ProjectSocialsFormSheet({ project, onClose }) {
  const queryClient = useQueryClient();
  const [savedForm] = useState(() => toSocialsForm(project));
  const [form, setForm] = useState(savedForm);

  // Save the social links. The server checks them, and its message shows in the toast
  const saveMutation = useMutation({
    mutationFn: () => updateProjectSocials(project.id, toSocialsData(form)),
    onSuccess: () => {
      showToast("success", `Social links of "${project.project_name}" saved.`);
      refreshProjects(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <FormSheet
      title="Edit social links"
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={isSaving}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <ProjectSocialFields form={form} onChange={setForm} disabled={isSaving} />
    </FormSheet>
  );
}
