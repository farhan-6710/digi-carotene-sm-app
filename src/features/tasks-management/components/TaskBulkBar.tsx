import { useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TaskActionModal } from "@/features/tasks-management/components/TaskActionModal";
import { TaskBulkPickDialog } from "@/features/tasks-management/components/TaskBulkPickDialog";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/features/tasks-management/constants/taskPriorities";
import { useTaskBulk } from "@/features/tasks-management/hooks/useTaskBulk";
import { useTaskBulkStatus } from "@/features/tasks-management/hooks/useTaskBulkStatus";
import type { TaskBulkBarProps, TaskBulkPickKind } from "@/features/tasks-management/types/taskBulk";
import { commonStatusActions } from "@/features/tasks-management/utils/taskBulk";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";

const PICKS: { kind: TaskBulkPickKind; label: string }[] = [
  { kind: "assignee", label: "Assignee" },
  { kind: "reviewer", label: "Reviewer" },
  { kind: "due", label: "Due" },
  { kind: "project", label: "Project" },
];

/** Shown while tasks are selected: change many at once. Scrolls sideways on a phone. */
export function TaskBulkBar({ tasks, reload, onClear }: TaskBulkBarProps) {
  const { teamMemberId, teamRole } = useAuth();
  const [pick, setPick] = useState<TaskBulkPickKind | null>(null);
  const bulk = useTaskBulk({ tasks, selectedIds: tasks.map((task) => task.id), reload });
  const status = useTaskBulkStatus({ tasks, run: bulk.run, isBusy: bulk.isBusy });
  const statusActions = commonStatusActions(tasks, { teamMemberId, isAdminOrManager: isAdminOrManagerRole(teamRole) });

  if (tasks.length === 0) return null;
  return (
    <div role="toolbar" aria-label="Bulk actions" className="flex items-center gap-2 overflow-x-auto rounded-xl border border-border bg-card p-2">
      <span className="shrink-0 px-2 text-sm font-medium">{tasks.length} selected</span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" className="shrink-0" disabled={bulk.isBusy || statusActions.length === 0} title={statusActions.length === 0 ? "No status change fits every selected task" : undefined}>
            Status
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {statusActions.map((action) => (
            <DropdownMenuItem key={action.id} onSelect={() => status.select(action)}>{action.label}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" className="shrink-0" disabled={bulk.isBusy}>Priority</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {TASK_PRIORITIES.map((priority) => (
            <DropdownMenuItem key={priority} onSelect={() => void bulk.run("priority", { priority }, true)}>
              {TASK_PRIORITY_LABELS[priority]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {PICKS.map(({ kind, label }) => (
        <Button key={kind} type="button" variant="outline" size="sm" className="shrink-0" disabled={bulk.isBusy} onClick={() => setPick(kind)}>
          {label}
        </Button>
      ))}
      <Button type="button" variant="ghost" size="sm" className="shrink-0" onClick={onClear}>Clear</Button>
      {pick ? (
        <TaskBulkPickDialog
          kind={pick}
          count={tasks.length}
          isBusy={bulk.isBusy}
          onApply={(kind, payload) => bulk.run(kind, payload, true)}
          onClose={() => setPick(null)}
        />
      ) : null}
      <TaskActionModal {...status.modal} />
    </div>
  );
}
