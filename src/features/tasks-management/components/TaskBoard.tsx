import { useMemo, useState } from "react";

import { TaskBoardColumn } from "@/features/tasks-management/components/TaskBoardColumn";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "@/features/tasks-management/constants/taskStatuses";
import type { TaskBoardProps } from "@/features/tasks-management/types/taskBoard";
import type { TaskStatus } from "@/features/tasks-management/types/types";
import { groupTasksByStatus } from "@/features/tasks-management/utils/taskBoard";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Desktop: every status side by side. Mobile: a status picker and one column. */
export function TaskBoard({ tasks, isLoading, onDropTask, movingId, statuses = TASK_STATUSES }: TaskBoardProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [mobileStatus, setMobileStatus] = useState<TaskStatus>("todo");
  const grouped = useMemo(() => groupTasksByStatus(tasks), [tasks]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card px-4">
        <RowsSkeleton rows={6} />
      </div>
    );
  }

  const columnProps = {
    draggingId,
    movingId,
    onDragStart: setDraggingId,
    onDragEnd: () => setDraggingId(null),
    onDropTask: (taskId: string, target: TaskStatus) => {
      setDraggingId(null);
      onDropTask(taskId, target);
    },
  };

  return (
    <>
      <div className="hidden gap-3 overflow-x-auto pb-2 md:flex">
        {statuses.map((status) => (
          <TaskBoardColumn key={status} status={status} tasks={grouped.get(status) ?? []} {...columnProps} />
        ))}
      </div>
      <div className="space-y-3 md:hidden">
        <Select value={mobileStatus} onValueChange={(value) => setMobileStatus(value as TaskStatus)}>
          <SelectTrigger className="h-11 w-full rounded-xl" aria-label="Status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statuses.map((status) => (
              <SelectItem key={status} value={status}>
                {TASK_STATUS_LABELS[status]} ({grouped.get(status)?.length ?? 0})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <TaskBoardColumn key={mobileStatus} status={mobileStatus} tasks={grouped.get(mobileStatus) ?? []} {...columnProps} fullWidth />
      </div>
    </>
  );
}
