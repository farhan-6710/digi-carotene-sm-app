import {
  devProjectToFormValues,
  emptyDevProjectFormValues,
  type DevProjectFormValues,
} from "@/features/dev-projects/utils/devProjectFormUtils";
import { useSimpleProjectDialog } from "@/features/sm-projects/hooks/useSimpleProjectDialog";
import type { ProjectDialogHookOptions } from "@/features/sm-projects/types/projectFormFields";
import { trimOrNull } from "@/features/sm-projects/utils/projectDialogUtils";
import { createDevProject, updateDevProject } from "@/services/projects/devProjectsService";
import { deleteDevProject } from "@/services/projects/projectDeleteService";

const devFields = (values: DevProjectFormValues) => ({
  repoUrl: trimOrNull(values.repoUrl),
  stagingUrl: trimOrNull(values.stagingUrl),
  productionUrl: trimOrNull(values.productionUrl),
  status: values.status,
});

export function useDevProjectDialog(options: ProjectDialogHookOptions) {
  return useSimpleProjectDialog({
    ...options,
    emptyValues: emptyDevProjectFormValues,
    toFormValues: devProjectToFormValues,
    create: (input, values) => createDevProject({ ...input, ...devFields(values) }),
    update: (projectId, input, values) => updateDevProject(projectId, { ...input, ...devFields(values) }),
    remove: deleteDevProject,
  });
}
