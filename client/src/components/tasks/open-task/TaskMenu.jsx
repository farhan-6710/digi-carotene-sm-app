import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, Link2, Trash2 } from "lucide-react";

import { MoreMenu } from "@/components/shared/MoreMenu";
import { DeleteTaskDialog } from "@/components/tasks/open-task/DeleteTaskDialog";
import { buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { useTaskAccess } from "@/hooks/tasks/useTaskAccess";
import { copyTask } from "@/services/tasks/tasksService";
import { getSiteOrigin } from "@/utils/shared/platform";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// The last actions of an open task or subtask: copy the link, duplicate, delete
export function TaskMenu({ task, onDeleted }) {
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const { canDeleteTask } = useTaskAccess();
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

  async function copyLink() {
    await navigator.clipboard.writeText(`${getSiteOrigin()}${buildTaskDetailPath(task.key)}`);
    showToast("success", "Link copied.");
  }

  return (
    <>
      <MoreMenu
        isBusy={copyMutation.isPending}
        actions={[
          { label: "Copy link", Icon: Link2, onSelect: () => void copyLink() },
          !isSubtask && can("tasks.create")
            ? { label: "Duplicate", Icon: Copy, onSelect: () => copyMutation.mutate() }
            : null,
          canDeleteTask(task) ? { label: "Delete", Icon: Trash2, onSelect: () => setIsDeleteOpen(true), isDelete: true } : null,
        ]}
      />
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
