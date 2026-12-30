import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Link } from "react-router";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";
import { cn } from "@/lib/utils";
import { deleteTaskDependency } from "@/services/tasks/taskDependenciesService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// A task that blocks the open one, or waits for it. link: { id, task }, path: where a click goes
export function BlockerRow({ link, path, canRemove }) {
  const queryClient = useQueryClient();
  const { key, title, status } = link.task;

  // Remove the link using the tasks API. The locks in the lists change with it
  const removeMutation = useMutation({
    mutationFn: () => deleteTaskDependency(link.id),
    onSuccess: () => {
      showToast("success", "Blocker removed.");
      return refreshTasks(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });
  const isRemoving = removeMutation.isPending;

  return (
    <li
      aria-busy={isRemoving}
      className={cn("flex items-center gap-2 py-2", isRemoving && "opacity-60")}
    >
      <Link to={path} className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 rounded-md outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary">
        <span className="min-w-0 flex-1 basis-52 wrap-anywhere">
          <span className="mr-2 text-xs text-muted-foreground">{key}</span>
          {title}
        </span>
        <StatusLabel label={TASK_STATUS_LABELS[status]} {...TASK_STEPS[status]} className="sm:w-44" />
      </Link>
      {isRemoving ? (
        <span role="status" aria-label="Removing" className="flex size-7 items-center justify-center">
          <LoadingSpinner size="sm" />
        </span>
      ) : null}
      {canRemove && !isRemoving ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="touch-area relative"
          aria-label={`Remove blocker ${key}`}
          onClick={() => removeMutation.mutate()}
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      ) : null}
    </li>
  );
}
