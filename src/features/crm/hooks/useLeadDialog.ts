import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import { useLeadDuplicateCheck } from "@/features/crm/hooks/useLeadDuplicateCheck";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { Lead } from "@/features/crm/types/types";
import type { LeadFormField, LeadFormValues } from "@/features/crm/types/leadFlowTypes";
import {
  emptyLeadFormValues,
  leadToFormValues,
  toLeadInput,
  validateLeadForm,
} from "@/features/crm/utils/leadFormUtils";
import { isOpenStage } from "@/features/crm/utils/leadStageUtils";
import { setNextFollowUp } from "@/services/crm/leadFollowUpsService";
import { createLead, updateLead } from "@/services/crm/leadsService";
import { createLeadNote } from "@/services/crm/leadNotesService";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { showToast } from "@/shared/utils/showToast";

type UseLeadDialogOptions = {
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

/** Create/Edit Lead form (E6-S1). Saving also keeps the next follow-up in sync (E4-S1). */
export function useLeadDialog({ reload, setError }: UseLeadDialogOptions) {
  const { teamMemberId } = useAuth();
  const { canCrm } = usePermissions();
  const { settings } = useCrmConfig();
  const { ownerOptions } = useCrmMembers();
  const { duplicates, checkDuplicates, clearDuplicates } = useLeadDuplicateCheck();
  const [open, setOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [values, setValues] = useState<LeadFormValues>(() =>
    emptyLeadFormValues(teamMemberId ?? "", settings.follow_up_offset_days),
  );

  const onFieldChange = useCallback(<K extends LeadFormField>(field: K, value: LeadFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
  }, []);

  const openAddDialog = useCallback(() => {
    setEditingLead(null);
    setValues(emptyLeadFormValues(teamMemberId ?? "", settings.follow_up_offset_days));
    clearDuplicates();
    setOpen(true);
  }, [clearDuplicates, settings.follow_up_offset_days, teamMemberId]);

  const openEditDialog = useCallback(
    (lead: Lead) => {
      setEditingLead(lead);
      setValues(leadToFormValues(lead));
      clearDuplicates();
      setOpen(true);
    },
    [clearDuplicates],
  );

  const onSave = useCallback(async () => {
    if (isSaving) return;
    const problem = validateLeadForm(values);
    if (problem) {
      showToast("error", problem);
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const input = toLeadInput(values);
      const lead = editingLead
        ? await updateLead(editingLead.id, input, input.ownerId !== editingLead.owner_id)
        : await createLead(input);
      if (isOpenStage(values.stage) && values.followUp) {
        const note = editingLead ? undefined : values.followUpNote;
        await setNextFollowUp(lead.id, values.followUp.date, values.followUp.time, note);
      }
      if (!editingLead && values.firstNote.trim()) {
        await createLeadNote(lead.id, values.firstNote);
      }
      showToast("success", `"${lead.name}" ${editingLead ? "updated" : "added"}.`);
      setOpen(false);
      await reload();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save lead.";
      setError(message);
      showToast("error", message);
    } finally {
      setIsSaving(false);
    }
  }, [editingLead, isSaving, reload, setError, values]);

  return {
    openAddDialog,
    openEditDialog,
    dialog: {
      open,
      onOpenChange: setOpen,
      isEditing: editingLead !== null,
      isSaving,
      values,
      onFieldChange,
      onSave,
      ownerOptions,
      canChangeOwner: canCrm("reassignLeads"),
      duplicates,
      onContactBlur: () => void checkDuplicates(values, editingLead?.id ?? null),
    },
  };
}
