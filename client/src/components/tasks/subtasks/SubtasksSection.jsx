import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { ChangeTaskStatusDialogs } from "@/components/tasks/change-task/ChangeTaskStatusDialogs";
import { QuickSubtaskInput } from "@/components/tasks/subtasks/QuickSubtaskInput";
import { SubtaskRow } from "@/components/tasks/subtasks/SubtaskRow";
import { SectionCard } from "@/components/shared/SectionCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { useChangeTaskStatus } from "@/hooks/tasks/useChangeTaskStatus";
import { fetchSubtasks } from "@/services/tasks/taskPageService";

const SUBTASKS_PAGE_SIZE = 10;

// The subtasks of an open task: add, tick and open them. Whoever may create tasks can add one.
// buildPath gets a subtask. onOpenForm: opens the form for a new one. readOnly: for the client portal, where it is
// not shown without subtasks
export function SubtasksSection({ parentTask, buildPath, onOpenForm, readOnly = false }) {
  const canCreate = usePermission().can("tasks.create");
  const status = useChangeTaskStatus();

  // Fetch the subtasks using the tasks API
  const subtasksQuery = useQuery({
    queryKey: QUERY_KEYS.SUBTASKS(parentTask.id),
    queryFn: () => fetchSubtasks(parentTask.id),
  });
  const subtasks = subtasksQuery.data;
  const counted = subtasks?.filter((subtask) => subtask.status !== "cancelled") ?? [];
  const doneCount = counted.filter((subtask) => subtask.status === "done").length;

  if (readOnly && subtasks?.length === 0) return null;

  // Who may add one gets the field to do so instead
  if (!canCreate && !subtasksQuery.isError && subtasks?.length === 0) {
    return <SectionCard title="Subtasks" description="No subtasks yet." />;
  }

  return (
    <SectionCard
      title="Subtasks"
      count={counted.length > 0 ? `${doneCount} of ${counted.length} done` : undefined}
      aside={
        readOnly ? null : (
          <PermissionButton permission="tasks.create" type="button" variant="outline" size="sm" className="shrink-0" onClick={() => onOpenForm({ subtask: null, parentTask })}>
            <Plus aria-hidden="true" />
            <span>
              Add<span className="sr-only sm:not-sr-only"> subtask</span>
            </span>
          </PermissionButton>
        )
      }
    >
      {!readOnly && canCreate ? <QuickSubtaskInput parentTask={parentTask} /> : null}
      {subtasksQuery.isError ? (
        <ErrorBanner message={subtasksQuery.error.message} onRetry={() => void subtasksQuery.refetch()} />
      ) : null}
      {subtasksQuery.isPending ? <RowsSkeleton rows={2} /> : null}
      {subtasks?.length > 0 ? (
        <PagedList
          isInset
          rows={subtasks}
          pageSize={SUBTASKS_PAGE_SIZE}
          renderRow={(subtask) => (
            <SubtaskRow key={subtask.id} subtask={subtask} path={buildPath(subtask)} status={readOnly ? null : status} />
          )}
        />
      ) : null}
      <ChangeTaskStatusDialogs status={status} />
    </SectionCard>
  );
}
