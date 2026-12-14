import { Plus } from "lucide-react";

import { MyTaskSectionList } from "@/features/tasks-management/components/MyTaskSectionList";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import { TasksTabs } from "@/features/tasks-management/components/TasksTabs";
import { ViewAsPicker } from "@/features/tasks-management/components/ViewAsPicker";
import { useMyTasks } from "@/features/tasks-management/hooks/useMyTasks";
import { useTaskDialog } from "@/features/tasks-management/hooks/useTaskDialog";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { PageShell } from "@/shared/components/PageShell";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { Button } from "@/shared/ui/button";

export function MyTasksPage() {
  const { can } = usePermissions();
  const list = useMyTasks();
  const { openAddDialog, dialog } = useTaskDialog({ reload: list.reload, setError: list.setError });
  const hasDueWork = list.sections.some((section) => section.id === "overdue" || section.id === "today");

  return (
    <PageShell
      heading="Tasks"
      description="Your work, grouped by when it is due."
      error={list.error}
      onRetry={() => void list.reload()}
      actions={
        <>
          {list.canViewAs ? <ViewAsPicker value={list.personId} onChange={list.setViewAs} /> : null}
          {can("tasks.create") ? (
            <Button onClick={() => openAddDialog()}>
              <Plus className="mr-2 size-4" />
              Add Task
            </Button>
          ) : null}
        </>
      }
      dialog={can("tasks.create") ? <TaskDialog {...dialog} /> : null}
    >
      <TasksTabs activeId="my" />
      {list.isLoading ? <LoadingSpinner /> : null}
      {!list.isLoading && !hasDueWork && !list.error ? (
        <p className="rounded-xl border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
          You're clear for today.
          {list.sections[0] ? ` Next: ${list.sections[0].tasks[0].title}` : ""}
        </p>
      ) : null}
      {list.sections.map((section) => (
        <MyTaskSectionList key={section.id} section={section} />
      ))}
    </PageShell>
  );
}
