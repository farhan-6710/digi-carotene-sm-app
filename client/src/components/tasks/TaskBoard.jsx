import { useMemo, useState } from "react";

import { TaskBoardColumn } from "@/components/tasks/TaskBoardColumn";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "@/constants/tasks/taskStatuses";
import { groupTasksByStatus } from "@/utils/tasks/taskBoard";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// The tasks by status: all columns next to each other, on a phone one at a time
export function TaskBoard({ tasks, isLoading, onDropTask, changes, onEditTask }) {
  const [draggingId, setDraggingId] = useState(null);
  const [phoneStatus, setPhoneStatus] = useState("todo");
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
    cardProps: { onDragStart: setDraggingId, onDragEnd: () => setDraggingId(null), changes, onEditTask },
    onDropTask: (taskId, target) => {
      setDraggingId(null);
      onDropTask(taskId, target);
    },
  };

  return (
    <>
      <div className="hidden gap-3 overflow-x-auto pb-2 md:flex">
        {TASK_STATUSES.map((status) => (
          <TaskBoardColumn key={status} status={status} tasks={grouped.get(status) ?? []} {...columnProps} />
        ))}
      </div>
      <div className="space-y-3 md:hidden">
        <Select value={phoneStatus} onValueChange={setPhoneStatus}>
          <SelectTrigger className="w-full" aria-label="Status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TASK_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {TASK_STATUS_LABELS[status]} ({grouped.get(status)?.length ?? 0})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <TaskBoardColumn key={phoneStatus} status={phoneStatus} tasks={grouped.get(phoneStatus) ?? []} isFullWidth {...columnProps} />
      </div>
    </>
  );
}
