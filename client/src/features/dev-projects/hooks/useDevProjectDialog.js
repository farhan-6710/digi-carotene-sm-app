import {
  devProjectToFormValues,
  emptyDevProjectFormValues,
} from "@/features/dev-projects/utils/devProjectFormUtils";
import { useSimpleProjectDialog } from "@/features/sm-projects/hooks/useSimpleProjectDialog";
import { trimOrNull } from "@/features/sm-projects/utils/projectDialogUtils";
import { createDevProject, updateDevProject } from "@/services/projects/devProjectsService";
import { deleteDevProject } from "@/services/projects/projectDeleteService";

const devFields = (values) => ({
  repoUrl: trimOrNull(values.repoUrl),
  stagingUrl: trimOrNull(values.stagingUrl),
  productionUrl: trimOrNull(values.productionUrl),
  status: values.status,
});

export function useDevProjectDialog(options) {
  return useSimpleProjectDialog({
    ...options,
    emptyValues: emptyDevProjectFormValues,
    toFormValues: devProjectToFormValues,
    create: (input, values) => createDevProject({ ...input, ...devFields(values) }),
    update: (projectId, input, values) => updateDevProject(projectId, { ...input, ...devFields(values) }),
    remove: deleteDevProject,
  });
}
