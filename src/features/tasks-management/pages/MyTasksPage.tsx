import { Plus } from "lucide-react";

import { MyTaskSectionList } from "@/features/tasks-management/components/MyTaskSectionList";
import { RescheduleModal } from "@/features/tasks-management/components/RescheduleModal";
import { TaskDrawer } from "@/features/tasks-management/components/TaskDrawer";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import { TasksTabs } from "@/features/tasks-management/components/TasksTabs";
import { ViewAsPicker } from "@/features/tasks-management/components/ViewAsPicker";
import { useMoveTask } from "@/features/tasks-management/hooks/useMoveTask";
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
  const filled = list.sections.filter((section) => section.tasks.length > 0);
  const hasDueWork = filled.some((section) => section.id === "overdue" || section.id === "today");
  const move = useMoveTask({ tasks: filled.flatMap((section) => section.tasks), reload: list.reload });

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
      dialog={
        <>
          {can("tasks.create") ? <TaskDialog {...dialog} /> : null}
          <TaskDrawer keys={filled.flatMap((section) => section.tasks.map((task) => task.key))} onChanged={list.reload} />
        </>
      }
    >
      <TasksTabs activeId="my" />
      {list.isLoading ? <LoadingSpinner /> : null}
      {!list.isLoading && !hasDueWork && !list.error ? (
        <p className="rounded-xl border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
          You're clear for today.
          {filled[0] ? ` Next: ${filled[0].tasks[0].title}` : ""}
        </p>
      ) : null}
      <RescheduleModal {...move.modal} />
      {list.sections.map((section) => (
        <MyTaskSectionList key={section.id} section={section} onMove={move.move} onDropTask={move.drop} />
      ))}
    </PageShell>
  );
}
