import { useCallback } from "react";

import { useProjectDialogState } from "@/features/sm-projects/hooks/useProjectDialogState";
import type { ProjectDialogSource } from "@/features/sm-projects/types/projectFormFields";
import type { SimpleProjectFormValues, UseSimpleProjectDialogOptions } from "@/features/sm-projects/types/simpleProjectDialog";
import { trimOrNull, validateBaseProjectForm, withManager } from "@/features/sm-projects/utils/projectDialogUtils";

/** Add, edit and delete dialog for dev and other projects. Each kind adds its own fields and services. */
export function useSimpleProjectDialog<
  TProject extends ProjectDialogSource,
  TValues extends SimpleProjectFormValues,
>({ emptyValues, toFormValues, create, update, remove, reload, setError }: UseSimpleProjectDialogOptions<TProject, TValues>) {
  const state = useProjectDialogState<TProject, TValues>({ emptyValues, toFormValues, reload, setError });
  const { values, setValues, editingProjectId } = state;
  const projectName = values.projectName.trim();

  const onFieldChange = useCallback(
    <K extends keyof TValues>(field: K, value: TValues[K]) => {
      setValues((current) =>
        field === "managerId" && typeof value === "string"
          ? withManager(current, value)
          : { ...current, [field]: value },
      );
    },
    [setValues],
  );

  const onSave = () => {
    const validationError = validateBaseProjectForm(values);
    if (validationError) return setError(validationError);
    const base = {
      projectName,
      clientId: values.clientId,
      managerId: values.managerId,
      teamMemberIds: values.teamMemberIds,
      description: trimOrNull(values.description),
      startDate: values.startDate || null,
      etaDate: values.etaDate || null,
    };
    void state.runSave(async () => {
      if (editingProjectId) {
        await update(editingProjectId, base, values);
        return `"${projectName}" updated successfully.`;
      }
      await create(base, values);
      return `"${projectName}" added successfully.`;
    });
  };

  const onDelete = () => {
    void state.runRemove(async (projectId) => {
      await remove(projectId);
      return `"${projectName}" removed successfully.`;
    });
  };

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
      onSave,
      onDelete: editingProjectId ? onDelete : undefined,
    },
  };
}
