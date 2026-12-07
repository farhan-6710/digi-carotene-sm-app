import { useCallback } from "react";

import type {
  TeamMemberFormField,
  TeamMemberFormValues,
  UseTeamMemberDialogOptions,
} from "@/features/team-management/types/teamMemberForm";
import type { TeamMember } from "@/features/team-management/types/types";
import {
  emptyTeamMemberFormValues,
  teamMemberToFormValues,
  toTeamMemberInput,
  validateTeamMemberForm,
} from "@/features/team-management/utils/teamMemberFormUtils";
import { createTeamMember, updateTeamMember } from "@/services/team/teamMembersService";
import { deleteTeamMember, isTeamMemberStillLinkedError } from "@/services/team/teamMemberDeleteService";
import { useFormDialogState } from "@/shared/hooks/useFormDialogState";

export function useTeamMemberDialog({ reload, setError }: UseTeamMemberDialogOptions) {
  const form = useFormDialogState<TeamMemberFormValues>({
    emptyValues: emptyTeamMemberFormValues,
    reload,
    setError,
    saveErrorMessage: "Failed to save team member.",
    deleteErrorMessage: "Failed to delete team member.",
  });
  const { values, setValues, editingId, runSave, runRemove, openAdd, openEdit } = form;

  const saveMember = useCallback(async () => {
    const validationError = validateTeamMemberForm(values);
    if (validationError) {
      setError(validationError);
      return;
    }
    await runSave(async () => {
      const input = toTeamMemberInput(values);
      if (editingId) {
        await updateTeamMember(editingId, input);
        return `"${input.memberName}" updated successfully.`;
      }
      await createTeamMember(input);
      return `"${input.memberName}" added successfully.`;
    });
  }, [editingId, runSave, setError, values]);

  /** Without `force`, a "still linked" error is rethrown so the dialog can offer a forced removal. */
  const removeMember = useCallback(
    async (options?: { force?: boolean }) => {
      const memberName = values.memberName.trim();
      await runRemove(
        async (memberId) => {
          await deleteTeamMember(memberId, options);
          return `"${memberName}" removed successfully.`;
        },
        (err) => !options?.force && isTeamMemberStillLinkedError(err),
      );
    },
    [runRemove, values.memberName],
  );

  return {
    openAddDialog: useCallback(() => openAdd(), [openAdd]),
    openEditDialog: useCallback(
      (member: TeamMember) => openEdit(member.id, teamMemberToFormValues(member)),
      [openEdit],
    ),
    dialog: {
      open: form.isOpen,
      onOpenChange: form.handleOpenChange,
      isEditing: editingId !== null,
      isSaving: form.isSaving,
      values,
      onFieldChange: (field: TeamMemberFormField, value: string) =>
        setValues((current) => ({ ...current, [field]: value })),
      onOnLeaveChange: (onLeave: boolean) => setValues((current) => ({ ...current, onLeave })),
      onSave: saveMember,
      onDelete: editingId ? removeMember : undefined,
    },
  };
}
