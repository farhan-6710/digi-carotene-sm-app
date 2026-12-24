import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { BlockerPicker } from "@/components/tasks/BlockerPicker";
import { BlockerRow } from "@/components/tasks/BlockerRow";
import { SectionCard } from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTaskDependencies } from "@/services/tasks/taskDependenciesService";

const NO_LINKS = [];

// A titled list of links to other tasks. Nothing when there are none
function LinkList({ label, links, buildPath, canRemove = false }) {
  if (links.length === 0) return null;
  return (
    <div>
      <h3 className="text-xs text-muted-foreground">{label}</h3>
      <ul className="divide-y">
        {links.map((link) => (
          <BlockerRow key={link.id} link={link} path={buildPath(link.task)} canRemove={canRemove} />
        ))}
      </ul>
    </div>
  );
}

// The tasks that have to be finished before this one, and the tasks that wait for it. buildPath gets a task
export function TaskBlockers({ task, canEdit, buildPath }) {
  const [isAdding, setIsAdding] = useState(false);

  // Fetch both lists using the tasks API
  const linksQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_DEPENDENCIES(task.id),
    queryFn: () => fetchTaskDependencies(task.id),
  });
  const blockedBy = linksQuery.data?.blocked_by ?? NO_LINKS;
  const blocking = linksQuery.data?.blocking ?? NO_LINKS;
  const isEmpty = linksQuery.isSuccess && blockedBy.length === 0 && blocking.length === 0;

  if (!canEdit && isEmpty) return null;

  return (
    <SectionCard
      title="Blockers"
      description={isEmpty ? "Nothing has to be finished first." : null}
      aside={
        canEdit && linksQuery.data ? (
          <Button type="button" variant="outline" size="sm" className="shrink-0" aria-expanded={isAdding} aria-label={isAdding ? "Cancel" : "Add blocker"} onClick={() => setIsAdding(!isAdding)}>
            {isAdding ? null : <Plus aria-hidden="true" />}
            {isAdding ? "Cancel" : "Add"}
          </Button>
        ) : null
      }
    >
      {isEmpty && !isAdding ? null : (
        <>
          {linksQuery.isError ? (
            <ErrorBanner message={linksQuery.error.message} onRetry={() => void linksQuery.refetch()} />
          ) : null}
          {isAdding ? (
            <BlockerPicker
              taskId={task.id}
              excludeIds={[task.id, ...blockedBy.map((link) => link.task.id)]}
              onAdded={() => setIsAdding(false)}
            />
          ) : null}
          {linksQuery.isPending ? <RowsSkeleton rows={2} /> : null}
          <LinkList label="Finish these first" links={blockedBy} buildPath={buildPath} canRemove={canEdit} />
          <LinkList label="These wait for this task" links={blocking} buildPath={buildPath} />
        </>
      )}
    </SectionCard>
  );
}
