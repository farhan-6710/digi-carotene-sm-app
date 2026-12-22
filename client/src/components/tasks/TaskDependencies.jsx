import { X } from "lucide-react";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { Link } from "react-router";
import { DependencyPicker } from "@/components/tasks/DependencyPicker";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { useTaskDependencies } from "@/hooks/tasks/useTaskDependencies";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function LinkList({ label, links, onRemove, isRemoving = () => false }) {
  const drawerPath = useTaskDrawerPath();
  if (links.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <ul className="space-y-1.5">
        {links.map((link) => (
          <li key={link.id} aria-busy={isRemoving(link)} className={cn("flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm", isRemoving(link) && "opacity-60")}>
            <Link to={drawerPath(link.other.key)} className="flex min-w-0 flex-1 items-center gap-2 hover:underline">
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{link.other.key}</span>
              <span className="truncate text-foreground">{link.other.title}</span>
            </Link>
            <TaskStatusBadge status={link.other.status} />
            {onRemove && isRemoving(link) ? (
              <span role="status" aria-label="Removing" className="flex size-7 items-center justify-center"><LoadingSpinner size="sm" /></span>
            ) : null}
            {onRemove && !isRemoving(link) ? (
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

export function TaskDependencies({ task, canEdit }) {
  const { blockedBy, blocking, isLoading, error, add, remove, isRemoving } = useTaskDependencies(task.id);
  const isEmpty = blockedBy.length === 0 && blocking.length === 0;

  if (!canEdit && !isLoading && !error && isEmpty) return null;

  return (
    <TaskPanel title="Dependencies">
      {error ? <ErrorBanner message={error} /> : null}
      {canEdit ? <DependencyPicker excludeIds={[task.id, ...blockedBy.map((link) => link.other.id)]} onPick={add} /> : null}
      {isLoading && isEmpty ? <RowsSkeleton rows={2} /> : null}
      {!isLoading && !error && isEmpty ? <p className="text-sm text-muted-foreground">Nothing blocks this task, and it blocks nothing.</p> : null}
      <LinkList label="Blocked by" links={blockedBy} onRemove={canEdit ? remove : undefined} isRemoving={isRemoving} />
      <LinkList label="Blocking" links={blocking} />
    </TaskPanel>
  );
}
