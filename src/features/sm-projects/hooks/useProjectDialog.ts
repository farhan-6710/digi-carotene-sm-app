import { useCallback, useState } from "react";

import { useProjectDialogState } from "@/features/sm-projects/hooks/useProjectDialogState";
import type { ProjectDialogHookOptions, ProjectOpenEditOptions } from "@/features/sm-projects/types/projectFormFields";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import { withManager } from "@/features/sm-projects/utils/projectDialogUtils";
import {
  emptyProjectFormValues,
  formValuesToSocials,
  projectToFormValues,
  validateProjectForm,
} from "@/features/sm-projects/utils/projectFormUtils";
import { parseProjectCommittedCounts } from "@/features/sm-projects/utils/projectCommittedCounts";
import type { ProjectFormField, ProjectFormValues } from "@/features/sm-projects/types/projectForm";
import { deleteProject } from "@/services/projects/projectDeleteService";
import {
  createProject,
  updateProject,
  updateProjectSocials,
} from "@/services/projects/projectMutationsService";

export function useProjectDialog({ reload, setError }: ProjectDialogHookOptions) {
  const [socialsOnly, setSocialsOnly] = useState(false);
  const clearSocialsOnly = useCallback(() => setSocialsOnly(false), []);
  const state = useProjectDialogState<ProjectListItem, ProjectFormValues>({
    emptyValues: emptyProjectFormValues,
    toFormValues: projectToFormValues,
    reload,
    setError,
    onReset: clearSocialsOnly,
  });
  const { values, setValues, editingProjectId, runSave, runRemove, openEditDialog: openBaseEdit } = state;
  const patch = useCallback(
    (next: Partial<ProjectFormValues>) => setValues((current) => ({ ...current, ...next })),
    [setValues],
  );

  const openEditDialog = useCallback(
    (project: ProjectListItem, options?: ProjectOpenEditOptions) => {
      const nextSocialsOnly = Boolean(options?.socialsOnly);
      openBaseEdit(project, !nextSocialsOnly);
      setSocialsOnly(nextSocialsOnly);
    },
    [openBaseEdit],
  );

  const saveProject = useCallback(async () => {
    const validationError = socialsOnly ? null : validateProjectForm(values);
    if (validationError) return setError(validationError);
    if (!editingProjectId && socialsOnly) {
      return setError("Social links can only be updated on an existing project.");
    }

    await runSave(async () => {
      const projectName = values.projectName.trim();
      const socials = formValuesToSocials(values);
      if (editingProjectId && socialsOnly) {
        await updateProjectSocials(editingProjectId, socials);
        return `Social links for "${projectName}" updated.`;
      }
      const counts = parseProjectCommittedCounts(values);
      if (!counts.ok) throw new Error(counts.error);
      const input = {
        projectName,
        clientId: values.clientId,
        managerId: values.managerId,
        socials,
        teamMemberIds: values.teamMemberIds,
        startDate: values.startDate || null,
        etaDate: values.etaDate || null,
        ...counts.value,
      };
      if (editingProjectId) {
        await updateProject(editingProjectId, { ...input, isActive: values.isActive });
        return `"${projectName}" updated successfully.`;
      }
      await createProject(input);
      return `"${projectName}" added successfully.`;
    });
  }, [editingProjectId, runSave, setError, socialsOnly, values]);

  const removeProject = useCallback(async () => {
    if (socialsOnly) return;
    await runRemove(async (projectId) => {
      const projectName = values.projectName.trim();
      await deleteProject(projectId);
      return `"${projectName}" removed successfully.`;
    });
  }, [runRemove, socialsOnly, values.projectName]);

  return {
    openAddDialog: state.openAddDialog,
    openEditDialog,
    dialog: {
      open: state.isDialogOpen,
      onOpenChange: state.handleDialogOpenChange,
      isEditing: editingProjectId !== null,
      isSaving: state.isSaving,
      socialsOnly,
      values,
      formSeeds: state.formSeeds,
      onFieldChange: (field: ProjectFormField, value: string) => patch({ [field]: value }),
      onClientChange: (clientId: string) => patch({ clientId }),
      onManagerChange: (managerId: string) => setValues((current) => withManager(current, managerId)),
      onTeamMemberIdsChange: (teamMemberIds: string[]) => patch({ teamMemberIds }),
      onActiveChange: (isActive: boolean) => patch({ isActive }),
      onSave: saveProject,
      onDelete: editingProjectId && !socialsOnly ? removeProject : undefined,
    },
  };
}
