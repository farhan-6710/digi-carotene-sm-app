import {
  devProjectToFormValues,
  emptyDevProjectFormValues,
} from "@/utils/projects/devProjectFormUtils";
import { useSimpleProjectDialog } from "@/hooks/projects/useSimpleProjectDialog";
import { trimOrNull } from "@/utils/projects/projectDialogUtils";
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
