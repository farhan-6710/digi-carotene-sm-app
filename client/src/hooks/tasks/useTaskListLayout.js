import { useMemo } from "react";

import { DEFAULT_TASK_COLUMNS, TASK_COLUMN_IDS, TASK_COLUMNS_STORAGE_KEY } from "@/constants/tasks/taskColumns";
import { DEFAULT_TASK_GROUP, TASK_GROUP_PARAM, TASK_GROUPS } from "@/constants/tasks/taskGrouping";
import { withTitleColumn } from "@/utils/tasks/taskListLayout";
import { usePersistedColumnIds } from "@/hooks/shared/usePersistedColumnIds";
import { useUrlParam } from "@/hooks/shared/useUrlParam";

const ALLOWED = new Set(TASK_COLUMN_IDS);

/** Grouping lives in the URL; the chosen columns stay in this browser. */
export function useTaskListLayout() {
  const [groupBy, setGroupBy] = useUrlParam(TASK_GROUP_PARAM, DEFAULT_TASK_GROUP, TASK_GROUPS);
  const { columnIds, setColumnIds } = usePersistedColumnIds(TASK_COLUMNS_STORAGE_KEY, DEFAULT_TASK_COLUMNS, ALLOWED);
  const columns = useMemo(() => withTitleColumn(columnIds), [columnIds]);

  return { groupBy, setGroupBy, columnIds: columns, setColumnIds: (next) => setColumnIds(next) };
}
