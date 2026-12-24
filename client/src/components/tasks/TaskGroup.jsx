import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { TablePagination } from "@/components/shared/TablePagination";
import { TaskRow } from "@/components/tasks/TaskRow";
import { TASK_BOARD_DRAG_TYPE } from "@/constants/tasks/taskBoard";
import { GROUP_PAGE_SIZE } from "@/constants/tasks/tasksTable";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { cn } from "@/lib/utils";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";

// One group of tasks, which can be closed. It has short pages, so the next groups stay in reach.
// filterKey: the filters of the page. When they change, the group is back on page 1.
// onDropTask: rows can be dropped here, undefined when they can't
export function TaskGroup({ group, filterKey, onDropTask, rowProps }) {
  const [isOpen, setIsOpen] = useState(true);
  const [isOver, setIsOver] = useState(false);
  const { tasks } = group;
  const lateCount = tasks.filter((task) => isTaskOverdue(task, new Date())).length;
  const { page, pageCount, setPage, start, end } = useTablePagination({
    total: tasks.length,
    resetKey: filterKey,
    pageSize: GROUP_PAGE_SIZE,
  });

  return (
    <section
      className={cn("divide-y divide-border/60", isOver && "bg-secondary/40 ring-2 ring-primary ring-inset")}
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
        className="flex min-h-10 w-full cursor-pointer items-center gap-2 bg-muted/30 px-4 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:px-5"
      >
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", !isOpen && "-rotate-90")} aria-hidden="true" />
        <span className={cn("truncate font-semibold", group.id === "overdue" && "text-destructive")}>{group.label}</span>
        <span className="text-muted-foreground tabular-nums">{tasks.length}</span>
        {lateCount > 0 && group.id !== "overdue" ? (
          <span className="ml-auto shrink-0 text-xs font-medium text-destructive tabular-nums">{lateCount} late</span>
        ) : null}
      </button>
      {isOpen ? (
        <TabFadeIn tab={page} className="divide-y divide-border/60">
          {tasks.slice(start, end).map((task) => (
            <TaskRow key={task.id} {...rowProps(task)} />
          ))}
        </TabFadeIn>
      ) : null}
      {isOpen && pageCount > 1 ? (
        // On the left, where it stays in sight when the table scrolls sideways
        <div className="sticky left-0 w-fit px-2 py-1.5 sm:px-3">
          <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </div>
      ) : null}
    </section>
  );
}
