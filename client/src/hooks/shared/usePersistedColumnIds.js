import { useCallback, useMemo, useState } from "react";

import {
  mergeColumnPreference,
  moveColumnId,
  readColumnPreference,
  writeColumnPreference,
} from "@/utils/shared/columnPreferenceStorage";

/**
 * Column visibility + order with localStorage persistence.
 * `allowedIds` filters stale ids when options change (e.g. Google campaign type).
 */
export function usePersistedColumnIds(storageKey, defaults, allowedIds) {
  const [columnIds, setColumnIdsState] = useState(() =>
    mergeColumnPreference(
      readColumnPreference(storageKey),
      defaults,
      allowedIds,
    ),
  );

  const resolvedIds = useMemo(
    () => mergeColumnPreference(columnIds, defaults, allowedIds),
    [allowedIds, columnIds, defaults],
  );

  const setColumnIds = useCallback(
    (next) => {
      setColumnIdsState((prev) => {
        const current = mergeColumnPreference(prev, defaults, allowedIds);
        const value = typeof next === "function" ? next(current) : next;
        const merged = mergeColumnPreference(value, defaults, allowedIds);
        writeColumnPreference(storageKey, merged);
        return merged;
      });
    },
    [allowedIds, defaults, storageKey],
  );

  const moveColumn = useCallback(
    (columnId, direction) => {
      setColumnIds((prev) => moveColumnId(prev, columnId, direction));
    },
    [setColumnIds],
  );

  return {
    columnIds: resolvedIds,
    setColumnIds,
    moveColumn,
  };
}
