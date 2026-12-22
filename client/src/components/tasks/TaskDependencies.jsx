import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { DependencyPicker } from "@/components/tasks/DependencyPicker";
import { DependencyRow } from "@/components/tasks/DependencyRow";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTaskDependencies } from "@/services/tasks/taskDependenciesService";

const NO_LINKS = [];

// A titled list of links to other tasks. Nothing when there are none
function LinkList({ label, links, canRemove = false }) {
  if (links.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <ul className="space-y-1.5">
        {links.map((link) => (
          <DependencyRow key={link.id} link={link} canRemove={canRemove} />
        ))}
      </ul>
    </div>
  );
}

// What blocks a task and what it blocks
export function TaskDependencies({ task, canEdit }) {
  // Fetch both lists using the tasks API
  const linksQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_DEPENDENCIES(task.id),
    queryFn: () => fetchTaskDependencies(task.id),
  });
  const blockedBy = linksQuery.data?.blocked_by ?? NO_LINKS;
  const blocking = linksQuery.data?.blocking ?? NO_LINKS;
  const isEmpty = linksQuery.data && blockedBy.length === 0 && blocking.length === 0;

  if (!canEdit && linksQuery.isSuccess && isEmpty) return null;

  return (
    <TaskPanel title="Dependencies">
      {linksQuery.isError ? (
        <ErrorBanner message={linksQuery.error.message} onRetry={() => void linksQuery.refetch()} />
      ) : null}
      {canEdit && linksQuery.data ? (
        <DependencyPicker taskId={task.id} excludeIds={[task.id, ...blockedBy.map((link) => link.task.id)]} />
      ) : null}
      {linksQuery.isPending ? <RowsSkeleton rows={2} /> : null}
      {isEmpty ? (
        <p className="text-sm text-muted-foreground">Nothing blocks this task, and it blocks nothing.</p>
      ) : null}
      <LinkList label="Blocked by" links={blockedBy} canRemove={canEdit} />
      <LinkList label="Blocking" links={blocking} />
    </TaskPanel>
  );
}
