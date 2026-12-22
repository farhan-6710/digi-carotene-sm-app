import { useMemo, useState } from "react";

import { TaskBoardColumn } from "@/components/tasks/TaskBoardColumn";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "@/constants/tasks/taskStatuses";
import { groupTasksByStatus } from "@/utils/tasks/taskBoard";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Desktop: every status side by side. Mobile: a status picker and one column. */
export function TaskBoard({ tasks, isLoading, onDropTask, movingId, statuses = TASK_STATUSES }) {
  const [draggingId, setDraggingId] = useState(null);
  const [mobileStatus, setMobileStatus] = useState("todo");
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
    onDropTask: (taskId, target) => {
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
        <Select value={mobileStatus} onValueChange={(value) => setMobileStatus(value)}>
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
