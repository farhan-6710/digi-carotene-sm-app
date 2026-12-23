import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { ChangeTaskStatusDialogs } from "@/components/tasks/ChangeTaskStatusDialogs";
import { QuickSubtaskInput } from "@/components/tasks/QuickSubtaskInput";
import { SubtaskRow } from "@/components/tasks/SubtaskRow";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { SUBTASKS_PAGE_SIZE } from "@/constants/tasks/taskDrawer";
import { useChangeTaskStatus } from "@/hooks/tasks/useChangeTaskStatus";
import { fetchSubtasks } from "@/services/tasks/taskPageService";

// The subtasks of an open task: add, tick and open them. Everyone on the team who can open the task can add one.
// buildPath gets a subtask. onOpenForm: opens the form for a new one. readOnly: for the client portal
export function SubtasksSection({ parentTask, buildPath, onOpenForm, readOnly = false }) {
  const status = useChangeTaskStatus();

  // Fetch the subtasks using the tasks API
  const subtasksQuery = useQuery({
    queryKey: QUERY_KEYS.SUBTASKS(parentTask.id),
    queryFn: () => fetchSubtasks(parentTask.id),
  });
  const subtasks = subtasksQuery.data;
  const counted = subtasks?.filter((subtask) => subtask.status !== "cancelled") ?? [];
  const doneCount = counted.filter((subtask) => subtask.status === "done").length;

  return (
    <TaskPanel
      title="Subtasks"
      count={counted.length > 0 ? `${doneCount} of ${counted.length} done` : undefined}
      description={readOnly ? "The parts of this task." : "For anyone on the team, each with a due date."}
      aside={
        readOnly ? null : (
          <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={() => onOpenForm({ subtask: null, parentTask })}>
            <Plus aria-hidden="true" />
            <span>
              Add<span className="sr-only sm:not-sr-only"> subtask</span>
            </span>
          </Button>
        )
      }
    >
      {readOnly ? null : <QuickSubtaskInput parentTask={parentTask} />}
      {subtasksQuery.isError ? (
        <ErrorBanner message={subtasksQuery.error.message} onRetry={() => void subtasksQuery.refetch()} />
      ) : null}
      {subtasksQuery.isPending ? <RowsSkeleton rows={2} /> : null}
      {readOnly && subtasks?.length === 0 ? <p className="text-muted-foreground">No subtasks yet.</p> : null}
      {subtasks?.length > 0 ? (
        <PagedList
          rows={subtasks}
          pageSize={SUBTASKS_PAGE_SIZE}
          renderRow={(subtask) => (
            <SubtaskRow key={subtask.id} subtask={subtask} path={buildPath(subtask)} status={readOnly ? null : status} />
          )}
        />
      ) : null}
      <ChangeTaskStatusDialogs status={status} />
    </TaskPanel>
  );
}
