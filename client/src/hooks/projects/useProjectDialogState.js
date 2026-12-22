import { useCallback, useState } from "react";

import { fetchTeamMembersByIds } from "@/services/team/teamMembersService";
import { useFormDialogState } from "@/hooks/shared/useFormDialogState";

/** Form dialog state plus the client / manager / team seeds shared by the SM, dev and other project dialogs. */
export function useProjectDialogState({ emptyValues, toFormValues, reload, setError, onReset }) {
  const [formSeeds, setFormSeeds] = useState(null);
  const clearSeeds = useCallback(() => {
    setFormSeeds(null);
    onReset?.();
  }, [onReset]);

  const form = useFormDialogState({
    emptyValues,
    reload,
    setError,
    saveErrorMessage: "Failed to save project.",
    deleteErrorMessage: "Failed to delete project.",
    onReset: clearSeeds,
  });
  const { openEdit, openAdd } = form;
  const openAddDialog = useCallback(() => openAdd(), [openAdd]);

  /** `loadMembers: false` skips fetching team member names (SM socials-only edit). */
  const openEditDialog = useCallback(
    (project, loadMembers = true) => {
      openEdit(project.id, toFormValues(project));
      setFormSeeds({ client: project.clients ?? null, manager: project.team_members ?? null, teamMembers: [] });

      const memberIds = project.team_member_ids ?? [];
      if (!loadMembers || memberIds.length === 0) return;

      void fetchTeamMembersByIds(memberIds)
        .then((members) => {
          const teamMembers = members.map(({ id, member_name }) => ({ id, member_name }));
          setFormSeeds((current) => (current ? { ...current, teamMembers } : current));
        })
        .catch(() => undefined);
    },
    [openEdit, toFormValues],
  );

  return {
    isDialogOpen: form.isOpen,
    editingProjectId: form.editingId,
    isSaving: form.isSaving,
    values: form.values,
    setValues: form.setValues,
    formSeeds,
    handleDialogOpenChange: form.handleOpenChange,
    openAddDialog,
    openEditDialog,
    runSave: form.runSave,
    runRemove: form.runRemove,
  };
}
