import { useCallback } from "react";

import type { OtherProjectListItem } from "@/features/other-projects/types/types";
import {
  otherProjectToFormValues,
  emptyOtherProjectFormValues,
  type OtherProjectFormValues,
} from "@/features/other-projects/utils/otherProjectFormUtils";
import { useProjectDialogState } from "@/features/sm-projects/hooks/useProjectDialogState";
import type { ProjectDialogHookOptions } from "@/features/sm-projects/types/projectFormFields";
import {
  trimOrNull,
  validateBaseProjectForm,
  withManager,
} from "@/features/sm-projects/utils/projectDialogUtils";
import { createOtherProject, updateOtherProject } from "@/services/projects/otherProjectsService";
import { deleteOtherProject } from "@/services/projects/projectDeleteService";

export function useOtherProjectDialog({ reload, setError }: ProjectDialogHookOptions) {
  const state = useProjectDialogState<OtherProjectListItem, OtherProjectFormValues>({
    emptyValues: emptyOtherProjectFormValues,
    toFormValues: otherProjectToFormValues,
    reload,
    setError,
  });
  const { values, setValues, editingProjectId, runSave, runRemove } = state;

  const onFieldChange = useCallback(
    <K extends keyof OtherProjectFormValues>(field: K, value: OtherProjectFormValues[K]) => {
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
        startDate: values.startDate || null,
        etaDate: values.etaDate || null,
      };
      if (editingProjectId) {
        await updateOtherProject(editingProjectId, { ...payload, isActive: values.isActive });
        return `"${projectName}" updated successfully.`;
      }
      await createOtherProject(payload);
      return `"${projectName}" added successfully.`;
    });
  }, [editingProjectId, runSave, setError, values]);

  const removeProject = useCallback(() => {
    void runRemove(async (projectId) => {
      const projectName = values.projectName.trim();
      await deleteOtherProject(projectId);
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
