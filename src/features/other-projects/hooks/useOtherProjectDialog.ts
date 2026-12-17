import {
  emptyOtherProjectFormValues,
  otherProjectToFormValues,
} from "@/features/other-projects/utils/otherProjectFormUtils";
import { useSimpleProjectDialog } from "@/features/sm-projects/hooks/useSimpleProjectDialog";
import type { ProjectDialogHookOptions } from "@/features/sm-projects/types/projectFormFields";
import { createOtherProject, updateOtherProject } from "@/services/projects/otherProjectsService";
import { deleteOtherProject } from "@/services/projects/projectDeleteService";

export function useOtherProjectDialog(options: ProjectDialogHookOptions) {
  return useSimpleProjectDialog({
    ...options,
    emptyValues: emptyOtherProjectFormValues,
    toFormValues: otherProjectToFormValues,
    create: (input) => createOtherProject(input),
    update: (projectId, input, values) => updateOtherProject(projectId, { ...input, isActive: values.isActive }),
    remove: deleteOtherProject,
  });
}
