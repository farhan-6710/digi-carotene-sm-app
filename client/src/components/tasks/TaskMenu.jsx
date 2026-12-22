import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, Link2, MoreHorizontal, Trash2 } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { DeleteTaskDialog } from "@/components/tasks/DeleteTaskDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { copyTask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// The "…" menu of an open task or subtask: copy the link, duplicate, delete
export function TaskMenu({ task, canDelete, onDeleted }) {
  const queryClient = useQueryClient();
  const isSubtask = Boolean(task.parent_id);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Copy the task with its subtasks, using the tasks API
  const copyMutation = useMutation({
    mutationFn: () => copyTask(task.id),
    onSuccess: ({ key, failed_subtasks: failed }) => {
      if (failed) {
        const subtasks = failed === 1 ? "1 subtask" : `${failed} subtasks`;
        showToast("error", `Task duplicated as ${key}, but ${subtasks} could not be copied. Add what is missing there.`);
      } else {
        showToast("success", "Task duplicated, with its subtasks.");
      }
      return refreshTasks(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });
  const isCopying = copyMutation.isPending;

  async function copyLink() {
    await navigator.clipboard.writeText(`${window.location.origin}${buildTaskDetailPath(task.key)}`);
    showToast("success", "Link copied.");
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="More actions" aria-busy={isCopying} disabled={isCopying}>
            {isCopying ? <LoadingSpinner size="sm" /> : <MoreHorizontal className="size-4" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => void copyLink()}>
            <Link2 className="mr-2 size-4" /> Copy link
          </DropdownMenuItem>
          {isSubtask ? null : (
            <DropdownMenuItem onSelect={() => copyMutation.mutate()}>
              <Copy className="mr-2 size-4" /> Duplicate
            </DropdownMenuItem>
          )}
          {canDelete ? (
            <DropdownMenuItem onSelect={() => setIsDeleteOpen(true)}>
              <Trash2 className="mr-2 size-4" /> Delete
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteTaskDialog
        taskId={task.id}
        isSubtask={isSubtask}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={onDeleted}
      />
    </>
  );
}
