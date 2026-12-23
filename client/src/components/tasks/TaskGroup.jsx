import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { TaskRow } from "@/components/tasks/TaskRow";
import { Button } from "@/components/ui/button";
import { TASK_BOARD_DRAG_TYPE } from "@/constants/tasks/taskBoard";
import { GROUP_MORE_ROWS, GROUP_ROWS } from "@/constants/tasks/tasksTable";
import { cn } from "@/lib/utils";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";

// One group of tasks, which can be closed. It starts with a few rows, so the next groups stay in reach.
// onDropTask: rows can be dropped here, undefined when they can't
export function TaskGroup({ group, onDropTask, rowProps }) {
  const [isOpen, setIsOpen] = useState(true);
  const [rowCount, setRowCount] = useState(GROUP_ROWS);
  const [isOver, setIsOver] = useState(false);
  const { tasks } = group;
  const lateCount = tasks.filter((task) => isTaskOverdue(task, new Date())).length;
  const hiddenCount = tasks.length - rowCount;

  return (
    <section
      className={cn("divide-y divide-border/60", isOver && "bg-secondary/40 ring-2 ring-brand ring-inset")}
      onDragOver={(event) => {
        if (!onDropTask || !event.dataTransfer.types.includes(TASK_BOARD_DRAG_TYPE)) return;
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        const taskId = event.dataTransfer.getData(TASK_BOARD_DRAG_TYPE);
        const isAlreadyHere = tasks.some((task) => task.id === taskId);
        if (onDropTask && taskId && !isAlreadyHere) onDropTask(taskId, group.id);
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-10 w-full cursor-pointer items-center gap-2 bg-muted/50 px-4 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset sm:px-5"
      >
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", !isOpen && "-rotate-90")} aria-hidden="true" />
        <span className={cn("truncate font-semibold", group.id === "overdue" && "text-destructive")}>{group.label}</span>
        <span className="text-muted-foreground tabular-nums">{tasks.length}</span>
        {lateCount > 0 && group.id !== "overdue" ? (
          <span className="ml-auto shrink-0 text-xs font-medium text-destructive tabular-nums">{lateCount} late</span>
        ) : null}
      </button>
      {isOpen ? tasks.slice(0, rowCount).map((task) => <TaskRow key={task.id} {...rowProps(task)} />) : null}
      {isOpen && hiddenCount > 0 ? (
        <div className="px-4 py-2 sm:px-5">
          <Button type="button" variant="ghost" size="sm" onClick={() => setRowCount(rowCount + GROUP_MORE_ROWS)}>
            Show {Math.min(hiddenCount, GROUP_MORE_ROWS)} more of {hiddenCount}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
