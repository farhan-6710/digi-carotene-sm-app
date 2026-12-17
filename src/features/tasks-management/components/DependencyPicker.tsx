import { useState } from "react";

import { useTaskSearch } from "@/features/tasks-management/hooks/useTaskSearch";
import type { DependencyPickerProps } from "@/features/tasks-management/types/dependencies";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { Input } from "@/shared/ui/input";

/** Search by key or title; clicking a result adds it. Reuses the Ctrl+K task search. */
export function DependencyPicker({ excludeIds, onPick }: DependencyPickerProps) {
  const [query, setQuery] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { results, isLoading, error, isSearchable } = useTaskSearch(query);
  const tasks = results.filter((result) => result.kind === "task" && !excludeIds.includes(result.id));

  const pick = async (id: string) => {
    setIsSaving(true);
    if (await onPick(id)) setQuery("");
    setIsSaving(false);
  };

  return (
    <div className="space-y-1">
      <Input aria-label="Add a blocker" placeholder="Add a blocker: search by key or title" value={query} disabled={isSaving} onChange={(event) => setQuery(event.target.value)} />
      {isSaving ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoadingSpinner size="sm" /> Adding…</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {isSearchable && isLoading ? <p className="text-sm text-muted-foreground">Searching…</p> : null}
      {isSearchable && !isLoading && !error && tasks.length === 0 ? <p className="text-sm text-muted-foreground">No tasks found.</p> : null}
      {tasks.length > 0 ? (
        <ul className="max-h-48 overflow-y-auto rounded-md border border-border" onWheel={(event) => event.stopPropagation()}>
          {tasks.map((task) => (
            <li key={task.id}>
              <button type="button" disabled={isSaving} onClick={() => void pick(task.id)} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-muted">
                <span className="truncate font-medium text-foreground">{task.label}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{task.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
