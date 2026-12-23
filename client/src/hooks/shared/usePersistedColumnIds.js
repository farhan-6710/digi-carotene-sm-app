import { useCallback, useMemo, useState } from "react";

import {
  mergeColumnPreference,
  moveColumnId,
  readColumnPreference,
  writeColumnPreference,
} from "@/utils/shared/columnPreferenceStorage";

// The columns the user chose and their order, kept in this browser. allowedIds: saved columns that no longer exist are
// left out, such as after another Google campaign type is opened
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
