import { useCallback, useState } from "react";

import type { AssignmentRule } from "@/features/crm/types/settingsTypes";
import type { AssignmentRuleFormValues } from "@/features/settings/types/types";
import {
  emptyRuleFormValues,
  formValuesToRule,
  ruleToFormValues,
  validateRuleForm,
} from "@/features/settings/utils/crmSettingsUtils";
import { saveAssignmentRule } from "@/services/crm/crmSettingsService";
import { showToast } from "@/shared/utils/showToast";

type Options = { rules: AssignmentRule[]; reload: () => Promise<void> };

export function useAssignmentRuleDialog({ rules, reload }: Options) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<AssignmentRuleFormValues>(() => emptyRuleFormValues(1));
  const [isSaving, setIsSaving] = useState(false);

  const onFieldChange = useCallback(
    <K extends keyof AssignmentRuleFormValues>(field: K, value: AssignmentRuleFormValues[K]) => {
      setValues((current) => ({ ...current, [field]: value }));
    },
    [],
  );

  const openAdd = useCallback(() => {
    const nextPriority = Math.max(0, ...rules.map((rule) => rule.priority)) + 1;
    setEditingId(null);
    setValues(emptyRuleFormValues(nextPriority));
    setOpen(true);
  }, [rules]);

  const openEdit = useCallback((rule: AssignmentRule) => {
    setEditingId(rule.id);
    setValues(ruleToFormValues(rule));
    setOpen(true);
  }, []);

  const save = useCallback(async () => {
    const validationError = validateRuleForm(values);
    if (validationError) {
      showToast("error", validationError);
      return;
    }
    setIsSaving(true);
    try {
      const rule = formValuesToRule(values);
      await saveAssignmentRule(editingId ? { ...rule, id: editingId } : rule);
      showToast("success", editingId ? "Rule updated." : "Rule added.");
      await reload();
      setOpen(false);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save rule.");
    } finally {
      setIsSaving(false);
    }
  }, [editingId, reload, values]);

  return {
    openAdd,
    openEdit,
    dialog: {
      open,
      onOpenChange: setOpen,
      isEditing: editingId !== null,
      isSaving,
      values,
      onFieldChange,
      onSave: save,
    },
  };
}
