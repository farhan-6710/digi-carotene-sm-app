import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { DeleteTaskViewDialog } from "@/components/tasks/saved-views/DeleteTaskViewDialog";
import { TaskViewsSection } from "@/components/tasks/saved-views/TaskViewsSection";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ALL_TASKS_PATH, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { READY_MADE_TASK_VIEWS } from "@/constants/tasks/taskViews";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchTaskSavedViews } from "@/services/tasks/taskSavedViewsService";
import { fromViewQuery } from "@/utils/tasks/taskViewQuery";

// The ready-made views of the tasks, the member's own ones and those of the team. A click opens the tasks of that view.
// page: where the person is now, "my" or "all"
export function TaskSavedViewsSheet({ page: currentPage, onClose }) {
  const { teamMemberId } = useAuth();
  const { getScope } = usePermission();
  const navigate = useNavigate();
  const [viewToDelete, setViewToDelete] = useState(null);

  // Fetch the views using the task saved views API
  const viewsQuery = useQuery({ queryKey: QUERY_KEYS.TASK_SAVED_VIEWS, queryFn: fetchTaskSavedViews });
  const ownViews = viewsQuery.data?.filter((view) => view.team_member_id === teamMemberId);
  const sharedViews = viewsQuery.data?.filter((view) => view.team_member_id !== teamMemberId) ?? [];

  function openReadyMade(view) {
    navigate(`${ALL_TASKS_PATH}?${view.query}`);
    onClose();
  }

  function openSaved(view) {
    const { page, search } = fromViewQuery(view.query, currentPage);
    navigate(`${page === "all" ? ALL_TASKS_PATH : TASKS_PATH}?${search}`);
    onClose();
  }

  return (
    <>
      <Sheet open onOpenChange={onClose}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Saved views</SheetTitle>
            <SheetDescription>Open a view to see your tasks with its filters, order and groups.</SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
            <TaskViewsSection title="Ready-made" views={READY_MADE_TASK_VIEWS} onOpen={openReadyMade} />
            <TaskViewsSection title="Yours" views={ownViews ?? []} onOpen={openSaved} onDelete={setViewToDelete}>
              {viewsQuery.isPending ? <RowsSkeleton rows={2} /> : null}
              {viewsQuery.isError ? (
                <ErrorBanner message={viewsQuery.error.message} onRetry={() => void viewsQuery.refetch()} />
              ) : null}
              {ownViews?.length === 0 ? (
                <p className="text-muted-foreground">No views yet. Set some filters, then choose More, Save this view.</p>
              ) : null}
            </TaskViewsSection>
            {sharedViews.length > 0 ? (
              <TaskViewsSection
                title="Shared by the team"
                views={sharedViews}
                onOpen={openSaved}
                onDelete={getScope("tasks.update") === "all" ? setViewToDelete : undefined}
              />
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
      <DeleteTaskViewDialog view={viewToDelete} onClose={() => setViewToDelete(null)} />
    </>
  );
}
