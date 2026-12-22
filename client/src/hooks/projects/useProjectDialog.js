import { useCallback, useState } from "react";

import { useProjectDialogState } from "@/hooks/projects/useProjectDialogState";
import { withManager } from "@/utils/projects/projectDialogUtils";
import {
  emptyProjectFormValues,
  formValuesToSocials,
  projectToFormValues,
  validateProjectForm,
} from "@/utils/projects/projectFormUtils";
import { parseProjectCommittedCounts } from "@/utils/projects/projectCommittedCounts";
import { deleteProject } from "@/services/projects/projectDeleteService";
import {
  createProject,
  updateProject,
  updateProjectSocials,
} from "@/services/projects/projectsService";

export function useProjectDialog({ reload, setError }) {
  const [socialsOnly, setSocialsOnly] = useState(false);
  const clearSocialsOnly = useCallback(() => setSocialsOnly(false), []);
  const state = useProjectDialogState({
    emptyValues: emptyProjectFormValues,
    toFormValues: projectToFormValues,
    reload,
    setError,
    onReset: clearSocialsOnly,
  });
  const { values, setValues, editingProjectId, runSave, runRemove, openEditDialog: openBaseEdit } = state;
  const patch = useCallback(
    (next) => setValues((current) => ({ ...current, ...next })),
    [setValues],
  );

  const openEditDialog = useCallback(
    (project, options) => {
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
      onFieldChange: (field, value) => patch({ [field]: value }),
      onClientChange: (clientId) => patch({ clientId }),
      onManagerChange: (managerId) => setValues((current) => withManager(current, managerId)),
      onTeamMemberIdsChange: (teamMemberIds) => patch({ teamMemberIds }),
      onActiveChange: (isActive) => patch({ isActive }),
      onSave: saveProject,
      onDelete: editingProjectId && !socialsOnly ? removeProject : undefined,
    },
  };
}
