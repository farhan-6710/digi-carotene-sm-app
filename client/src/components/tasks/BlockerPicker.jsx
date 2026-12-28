import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { useSearch } from "@/hooks/search/useSearch";
import { addTaskDependency } from "@/services/tasks/taskDependenciesService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

const NO_PAGES = [];

// Search by key or title; clicking a result makes the task wait for it. Uses the search in the header
export function BlockerPicker({ taskId, excludeIds, onAdded }) {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const { results, isLoading, error, isSearchable } = useSearch(query, NO_PAGES, true);
  const tasks = results.filter((result) => result.kind === "task" && !excludeIds.includes(result.id));

  // Add the blocker using the tasks API. The locks in the lists change with it.
  // The database refuses a loop or a duplicate, and its message is shown
  const addMutation = useMutation({
    mutationFn: (depends_on_id) => addTaskDependency(taskId, { depends_on_id }),
    onSuccess: async () => {
      await refreshTasks(queryClient);
      onAdded();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = addMutation.isPending;

  return (
    <div className="space-y-1">
      <Input autoFocus autoComplete="off" aria-label="Search the task that has to be finished first" placeholder="Which task has to be finished first?" value={query} disabled={isSaving} onChange={(event) => setQuery(event.target.value)} />
      {isSaving ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoadingSpinner size="sm" /> Adding…</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {isSearchable && isLoading ? <p className="text-sm text-muted-foreground">Searching…</p> : null}
      {isSearchable && !isLoading && !error && tasks.length === 0 ? <p className="text-sm text-muted-foreground">No tasks found.</p> : null}
      {tasks.length > 0 ? (
        <ul className="max-h-48 overflow-y-auto rounded-md border border-border" onWheel={(event) => event.stopPropagation()}>
          {tasks.map((task) => (
            <li key={task.id}>
              <button type="button" disabled={isSaving} onClick={() => addMutation.mutate(task.id)} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-muted">
                <span className="min-w-0 font-medium text-foreground wrap-anywhere md:truncate">{task.label}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{task.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
