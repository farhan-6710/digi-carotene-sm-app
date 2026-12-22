import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Link } from "react-router";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { Button } from "@/components/ui/button";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { cn } from "@/lib/utils";
import { deleteTaskDependency } from "@/services/tasks/taskDependenciesService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// A task that blocks the open one, or waits for it. link: { id, task }
export function DependencyRow({ link, canRemove }) {
  const queryClient = useQueryClient();
  const drawerPath = useTaskDrawerPath();
  const { key, title, status } = link.task;

  // Remove the link using the tasks API. The locks in the lists change with it
  const removeMutation = useMutation({
    mutationFn: () => deleteTaskDependency(link.id),
    onSuccess: () => {
      showToast("success", "Dependency removed.");
      return refreshTasks(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });
  const isRemoving = removeMutation.isPending;

  return (
    <li
      aria-busy={isRemoving}
      className={cn("flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm", isRemoving && "opacity-60")}
    >
      <Link to={drawerPath(key)} className="flex min-w-0 flex-1 items-center gap-2 hover:underline">
        <span className="shrink-0 font-mono text-xs text-muted-foreground">{key}</span>
        <span className="truncate text-foreground">{title}</span>
      </Link>
      <TaskStatusBadge status={status} />
      {isRemoving ? (
        <span role="status" aria-label="Removing" className="flex size-7 items-center justify-center">
          <LoadingSpinner size="sm" />
        </span>
      ) : null}
      {canRemove && !isRemoving ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label={`Remove blocker ${key}`}
          onClick={() => removeMutation.mutate()}
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      ) : null}
    </li>
  );
}
