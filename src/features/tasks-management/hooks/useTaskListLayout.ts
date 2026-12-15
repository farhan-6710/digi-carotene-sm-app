import { useMemo } from "react";

import { DEFAULT_TASK_COLUMNS, TASK_COLUMN_IDS, TASK_COLUMNS_STORAGE_KEY } from "@/features/tasks-management/constants/taskColumns";
import { DEFAULT_TASK_GROUP, TASK_GROUP_PARAM, TASK_GROUPS } from "@/features/tasks-management/constants/taskGrouping";
import type { TaskColumnId } from "@/features/tasks-management/types/taskList";
import { withTitleColumn } from "@/features/tasks-management/utils/taskListLayout";
import { usePersistedColumnIds } from "@/shared/hooks/usePersistedColumnIds";
import { useUrlParam } from "@/shared/hooks/useUrlParam";

const ALLOWED = new Set<string>(TASK_COLUMN_IDS);

/** Grouping lives in the URL; the chosen columns stay in this browser. */
export function useTaskListLayout() {
  const [groupBy, setGroupBy] = useUrlParam(TASK_GROUP_PARAM, DEFAULT_TASK_GROUP, TASK_GROUPS);
  const { columnIds, setColumnIds } = usePersistedColumnIds(TASK_COLUMNS_STORAGE_KEY, DEFAULT_TASK_COLUMNS, ALLOWED);
  const columns = useMemo(() => withTitleColumn(columnIds), [columnIds]);

  return { groupBy, setGroupBy, columnIds: columns, setColumnIds: (next: TaskColumnId[]) => setColumnIds(next) };
}
