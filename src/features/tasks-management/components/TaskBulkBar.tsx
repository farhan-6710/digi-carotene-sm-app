import { ChevronDown, Trash2, X } from "lucide-react";
import { useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TaskActionModal } from "@/features/tasks-management/components/TaskActionModal";
import { TaskBulkPickDialog } from "@/features/tasks-management/components/TaskBulkPickDialog";
import { BULK_PICKS, BULK_MENU_BUTTON_CLASS } from "@/features/tasks-management/constants/taskBulk";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/features/tasks-management/constants/taskPriorities";
import { useTaskBulk } from "@/features/tasks-management/hooks/useTaskBulk";
import { useTaskBulkStatus } from "@/features/tasks-management/hooks/useTaskBulkStatus";
import type { TaskBulkBarProps, TaskBulkPickKind } from "@/features/tasks-management/types/taskBulk";
import { commonStatusActions } from "@/features/tasks-management/utils/taskBulk";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { formatBulkDeleteMessage } from "@/shared/utils/directoryBulkDeleteUtils";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

/** Shown in the list header while tasks are selected: change or delete many at once. Scrolls sideways on a phone. */
export function TaskBulkBar({ tasks, reload, onClear, canDelete, isDeleting, onDelete }: TaskBulkBarProps) {
  const { teamMemberId, teamRole } = useAuth();
  const [pick, setPick] = useState<TaskBulkPickKind | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const bulk = useTaskBulk({ tasks, selectedIds: tasks.map((task) => task.id), reload });
  const status = useTaskBulkStatus({ tasks, run: bulk.run, isBusy: bulk.isBusy });
  const statusActions = commonStatusActions(tasks, { teamMemberId, isAdminOrManager: isAdminOrManagerRole(teamRole) });
  const isBusy = bulk.isBusy || isDeleting;

  if (tasks.length === 0) return null;
  return (
    <div role="toolbar" aria-label="Bulk actions" className="flex max-w-full items-center gap-1.5 overflow-x-auto">
      <span className="shrink-0 pr-1 text-xs font-semibold text-primary tabular-nums">{tasks.length} selected</span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" className={BULK_MENU_BUTTON_CLASS} disabled={isBusy || statusActions.length === 0} title={statusActions.length === 0 ? "No status change fits every selected task" : undefined}>
            Status <ChevronDown className="size-3.5 opacity-60" />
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
          <Button type="button" variant="outline" size="sm" className={BULK_MENU_BUTTON_CLASS} disabled={isBusy}>
            Priority <ChevronDown className="size-3.5 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {TASK_PRIORITIES.map((priority) => (
            <DropdownMenuItem key={priority} onSelect={() => void bulk.run("priority", { priority }, true)}>
              {TASK_PRIORITY_LABELS[priority]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" className={BULK_MENU_BUTTON_CLASS} disabled={isBusy}>
            More <ChevronDown className="size-3.5 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {BULK_PICKS.map(({ kind, label }) => (
            <DropdownMenuItem key={kind} onSelect={() => setPick(kind)}>{label}</DropdownMenuItem>
          ))}
          {canDelete ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setIsConfirmingDelete(true)}>
                <Trash2 /> Delete…
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button type="button" variant="ghost" size="sm" className={BULK_MENU_BUTTON_CLASS} disabled={isBusy} onClick={onClear}>
        <X /> Clear
      </Button>
      {pick ? (
        <TaskBulkPickDialog kind={pick} count={tasks.length} isBusy={bulk.isBusy} onApply={(kind, payload) => bulk.run(kind, payload, true)} onClose={() => setPick(null)} />
      ) : null}
      <TaskActionModal {...status.modal} />
      <ConfirmationModal
        open={isConfirmingDelete}
        onOpenChange={setIsConfirmingDelete}
        title="Delete selected?"
        description="This cannot be undone."
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={isDeleting}
        onConfirm={async () => {
          await onDelete();
          setIsConfirmingDelete(false);
        }}
      >
        <p className="text-sm font-medium text-destructive">{formatBulkDeleteMessage(tasks.length, "task", "tasks")}</p>
      </ConfirmationModal>
    </div>
  );
}
