import { useCallback, useMemo, useState } from "react";

import { CRM_PICKLIST_CATEGORIES } from "@/features/crm/constants/crmSettings";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { CrmPicklistItem, CrmPicklistType } from "@/features/crm/types/settingsTypes";
import { moveItem, toPicklistKey } from "@/features/crm/utils/crmSettingsUtils";
import { createPicklistItem, updatePicklistItem } from "@/services/crm/crmSettingsService";
import { showToast } from "@/shared/utils/showToast";

/** Add / rename / reorder / (de)activate values of one picklist. Values are never deleted. */
export function usePicklistEditor(type: CrmPicklistType) {
  const { picklists, reload } = useCrmConfig();
  const [isSaving, setIsSaving] = useState(false);
  const items = useMemo(
    () =>
      picklists
        .filter((item) => item.type === type)
        .sort((a, b) => a.sort_order - b.sort_order),
    [picklists, type],
  );

  const run = useCallback(
    async (action: () => Promise<unknown>, success: string): Promise<boolean> => {
      setIsSaving(true);
      try {
        await action();
        showToast("success", success);
        await reload();
        return true;
      } catch (err) {
        showToast("error", err instanceof Error ? err.message : "Failed to save value.");
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [reload],
  );

  const add = useCallback(
    (label: string) => {
      const key = toPicklistKey(label);
      if (!key) {
        showToast("error", "Enter a label with letters or numbers.");
        return Promise.resolve(false);
      }
      if (items.some((item) => item.key === key)) {
        showToast("error", "That value already exists — reactivate or rename it instead.");
        return Promise.resolve(false);
      }
      const nextOrder = Math.max(0, ...items.map((item) => item.sort_order)) + 1;
      return run(() => createPicklistItem(type, key, label, nextOrder, CRM_PICKLIST_CATEGORIES[type]?.[0].value ?? null), `"${label.trim()}" added.`);
    },
    [items, run, type],
  );

  const rename = useCallback(
    (item: CrmPicklistItem, label: string) =>
      run(() => updatePicklistItem(item.id, { label: label.trim() }), "Value renamed."),
    [run],
  );

  const setActive = useCallback(
    (item: CrmPicklistItem, active: boolean) =>
      run(
        () => updatePicklistItem(item.id, { active }),
        active ? `"${item.label}" reactivated.` : `"${item.label}" deactivated.`,
      ),
    [run],
  );

  const setCategory = useCallback(
    (item: CrmPicklistItem, category: string) =>
      run(() => updatePicklistItem(item.id, { category }), `"${item.label}" updated.`),
    [run],
  );

  const move = useCallback(
    (index: number, direction: -1 | 1) => {
      const reordered = moveItem(items, index, direction);
      const changed = reordered
        .map((item, position) => ({ item, sortOrder: position + 1 }))
        .filter(({ item, sortOrder }) => item.sort_order !== sortOrder);
      return run(
        () =>
          Promise.all(
            changed.map(({ item, sortOrder }) =>
              updatePicklistItem(item.id, { sort_order: sortOrder }),
            ),
          ),
        "Order saved.",
      );
    },
    [items, run],
  );

  return { items, isSaving, add, rename, setActive, setCategory, move };
}
