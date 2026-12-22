import {
  emptyOtherProjectFormValues,
  otherProjectToFormValues,
} from "@/utils/projects/otherProjectFormUtils";
import { useSimpleProjectDialog } from "@/hooks/projects/useSimpleProjectDialog";
import { createOtherProject, updateOtherProject } from "@/services/projects/otherProjectsService";
import { deleteOtherProject } from "@/services/projects/projectDeleteService";

export function useOtherProjectDialog(options) {
  return useSimpleProjectDialog({
    ...options,
    emptyValues: emptyOtherProjectFormValues,
    toFormValues: otherProjectToFormValues,
    create: (input) => createOtherProject(input),
    update: (projectId, input, values) => updateOtherProject(projectId, { ...input, isActive: values.isActive }),
    remove: deleteOtherProject,
  });
}
