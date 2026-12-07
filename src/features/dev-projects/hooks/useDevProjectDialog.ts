import { useCallback } from "react";

import type { DevProjectListItem } from "@/features/dev-projects/types/types";
import {
  devProjectToFormValues,
  emptyDevProjectFormValues,
  type DevProjectFormValues,
} from "@/features/dev-projects/utils/devProjectFormUtils";
import { useProjectDialogState } from "@/features/sm-projects/hooks/useProjectDialogState";
import type { ProjectDialogHookOptions } from "@/features/sm-projects/types/projectFormFields";
import {
  trimOrNull,
  validateBaseProjectForm,
  withManager,
} from "@/features/sm-projects/utils/projectDialogUtils";
import { createDevProject, updateDevProject } from "@/services/projects/devProjectsService";
import { deleteDevProject } from "@/services/projects/projectDeleteService";

export function useDevProjectDialog({ reload, setError }: ProjectDialogHookOptions) {
  const state = useProjectDialogState<DevProjectListItem, DevProjectFormValues>({
    emptyValues: emptyDevProjectFormValues,
    toFormValues: devProjectToFormValues,
    reload,
    setError,
  });
  const { values, setValues, editingProjectId, runSave, runRemove } = state;

  const onFieldChange = useCallback(
    <K extends keyof DevProjectFormValues>(field: K, value: DevProjectFormValues[K]) => {
      setValues((current) =>
        field === "managerId" && typeof value === "string"
          ? withManager(current, value)
          : { ...current, [field]: value },
      );
    },
    [setValues],
  );

  const saveProject = useCallback(() => {
    const validationError = validateBaseProjectForm(values);
    if (validationError) {
      setError(validationError);
      return;
    }
    void runSave(async () => {
      const projectName = values.projectName.trim();
      const payload = {
        projectName,
        clientId: values.clientId,
        managerId: values.managerId,
        teamMemberIds: values.teamMemberIds,
        description: trimOrNull(values.description),
        repoUrl: trimOrNull(values.repoUrl),
        stagingUrl: trimOrNull(values.stagingUrl),
        productionUrl: trimOrNull(values.productionUrl),
        startDate: values.startDate || null,
        etaDate: values.etaDate || null,
        status: values.status,
      };
      if (editingProjectId) {
        await updateDevProject(editingProjectId, payload);
        return `"${projectName}" updated successfully.`;
      }
      await createDevProject(payload);
      return `"${projectName}" added successfully.`;
    });
  }, [editingProjectId, runSave, setError, values]);

  const removeProject = useCallback(() => {
    void runRemove(async (projectId) => {
      const projectName = values.projectName.trim();
      await deleteDevProject(projectId);
      return `"${projectName}" removed successfully.`;
    });
  }, [runRemove, values.projectName]);

  return {
    openAddDialog: state.openAddDialog,
    openEditDialog: state.openEditDialog,
    dialog: {
      open: state.isDialogOpen,
      onOpenChange: state.handleDialogOpenChange,
      isEditing: editingProjectId !== null,
      isSaving: state.isSaving,
      values,
      formSeeds: state.formSeeds,
      onFieldChange,
      onSave: saveProject,
      onDelete: editingProjectId ? removeProject : undefined,
    },
  };
}
