import { useMemo, useState } from "react";

import { keepAllowedColumns, moveColumnId, readSavedColumns, saveColumns } from "@/utils/shared/savedColumns";

// The columns the user chose and their order, kept in this browser. allowedIds: saved columns that no longer exist are
// left out, such as after another Google campaign type is opened
export function usePersistedColumnIds(storageKey, defaults, allowedIds) {
  const [chosenIds, setChosenIds] = useState(() =>
    keepAllowedColumns(readSavedColumns(storageKey), defaults, allowedIds),
  );
  const columnIds = useMemo(
    () => keepAllowedColumns(chosenIds, defaults, allowedIds),
    [chosenIds, defaults, allowedIds],
  );

  const setColumnIds = (nextIds) => {
    const ids = keepAllowedColumns(nextIds, defaults, allowedIds);
    setChosenIds(ids);
    saveColumns(storageKey, ids);
  };

  return {
    columnIds,
    setColumnIds,
    moveColumn: (columnId, direction) => setColumnIds(moveColumnId(columnIds, columnId, direction)),
  };
}
