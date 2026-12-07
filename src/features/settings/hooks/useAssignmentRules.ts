import { useCallback, useState } from "react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { AssignmentRule } from "@/features/crm/types/settingsTypes";
import {
  deleteAssignmentRule,
  fetchAssignmentRules,
  saveAssignmentRule,
  updateCrmSettings,
} from "@/services/crm/crmSettingsService";
import { useFetch } from "@/shared/hooks/useFetch";
import { showToast } from "@/shared/utils/showToast";

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

/** Rule list + quick actions (toggle active, delete) + the fallback owner setting. */
export function useAssignmentRules() {
  const { settings, reload: reloadConfig } = useCrmConfig();
  const load = useCallback(() => fetchAssignmentRules(), []);
  const { data: rules, isLoading, error, reload } = useFetch<AssignmentRule[]>(load, []);
  const [isSaving, setIsSaving] = useState(false);

  const setActive = useCallback(
    async (rule: AssignmentRule, active: boolean) => {
      setIsSaving(true);
      try {
        await saveAssignmentRule({ ...rule, active });
        showToast("success", `"${rule.name}" ${active ? "activated" : "paused"}.`);
        await reload();
      } catch (err) {
        showToast("error", errorMessage(err, "Failed to update rule."));
      } finally {
        setIsSaving(false);
      }
    },
    [reload],
  );

  const remove = useCallback(
    async (rule: AssignmentRule) => {
      setIsSaving(true);
      try {
        await deleteAssignmentRule(rule.id);
        showToast("success", `"${rule.name}" deleted.`);
        await reload();
      } catch (err) {
        showToast("error", errorMessage(err, "Failed to delete rule."));
      } finally {
        setIsSaving(false);
      }
    },
    [reload],
  );

  const setFallbackOwner = useCallback(
    async (ownerId: string) => {
      setIsSaving(true);
      try {
        await updateCrmSettings({ fallback_owner_id: ownerId || null });
        showToast("success", "Fallback owner saved.");
        await reloadConfig();
      } catch (err) {
        showToast("error", errorMessage(err, "Failed to save fallback owner."));
      } finally {
        setIsSaving(false);
      }
    },
    [reloadConfig],
  );

  return {
    rules,
    isLoading,
    error,
    reload,
    isSaving,
    fallbackOwnerId: settings.fallback_owner_id,
    setActive,
    remove,
    setFallbackOwner,
  };
}
