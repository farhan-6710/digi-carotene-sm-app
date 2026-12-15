import { X } from "lucide-react";
import { Link } from "react-router";

import { DependencyPicker } from "@/features/tasks-management/components/DependencyPicker";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { useTaskDependencies } from "@/features/tasks-management/hooks/useTaskDependencies";
import { useTaskDrawerPath } from "@/features/tasks-management/hooks/useTaskDrawerPath";
import type { TaskDependenciesProps, TaskDependency } from "@/features/tasks-management/types/dependencies";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { Button } from "@/shared/ui/button";

type LinkListProps = { label: string; links: TaskDependency[]; onRemove?: (link: TaskDependency) => void };

function LinkList({ label, links, onRemove }: LinkListProps) {
  const drawerPath = useTaskDrawerPath();
  if (links.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <ul className="space-y-1.5">
        {links.map((link) => (
          <li key={link.id} className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm">
            <Link to={drawerPath(link.other.key)} className="flex min-w-0 flex-1 items-center gap-2 hover:underline">
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{link.other.key}</span>
              <span className="truncate text-foreground">{link.other.title}</span>
            </Link>
            <TaskStatusBadge status={link.other.status} />
            {onRemove ? (
              <Button type="button" variant="ghost" size="icon" className="size-7" aria-label={`Remove blocker ${link.other.key}`} onClick={() => onRemove(link)}>
                <X className="size-4" aria-hidden="true" />
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TaskDependencies({ task, canEdit }: TaskDependenciesProps) {
  const { blockedBy, blocking, isLoading, error, add, remove } = useTaskDependencies(task.id);
  const isEmpty = blockedBy.length === 0 && blocking.length === 0;

  if (!canEdit && !isLoading && !error && isEmpty) return null;

  return (
    <section className="space-y-3" aria-label="Dependencies">
      <h3 className="text-sm font-semibold text-foreground">Dependencies</h3>
      {error ? <ErrorBanner message={error} /> : null}
      {canEdit ? <DependencyPicker excludeIds={[task.id, ...blockedBy.map((link) => link.other.id)]} onPick={add} /> : null}
      {isLoading && isEmpty ? <LoadingSpinner /> : null}
      {!isLoading && !error && isEmpty ? <p className="text-sm text-muted-foreground">Nothing blocks this task, and it blocks nothing.</p> : null}
      <LinkList label="Blocked by" links={blockedBy} onRemove={canEdit ? remove : undefined} />
      <LinkList label="Blocking" links={blocking} />
    </section>
  );
}
