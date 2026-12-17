import { CircleCheck, Plus } from "lucide-react";

import { MyTaskSectionList } from "@/features/tasks-management/components/MyTaskSectionList";
import { RescheduleModal } from "@/features/tasks-management/components/RescheduleModal";
import { TaskDrawer } from "@/features/tasks-management/components/TaskDrawer";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import { TasksTabs } from "@/features/tasks-management/components/TasksTabs";
import { MyTasksToolbar } from "@/features/tasks-management/components/MyTasksToolbar";
import { useMoveTask } from "@/features/tasks-management/hooks/useMoveTask";
import { useMyTasks } from "@/features/tasks-management/hooks/useMyTasks";
import { useTaskDialog } from "@/features/tasks-management/hooks/useTaskDialog";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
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
        can("tasks.create") ? (
          <Button onClick={() => openAddDialog()}>
            <Plus aria-hidden="true" />
            Add task
          </Button>
        ) : null
      }
      dialog={
        <>
          {can("tasks.create") ? <TaskDialog {...dialog} /> : null}
          <TaskDrawer keys={filled.flatMap((section) => section.tasks.map((task) => task.key))} onChanged={list.reload} />
        </>
      }
    >
      <TasksTabs activeId="my" />
      <MyTasksToolbar
        sections={list.sections}
        isLoading={list.isLoading}
        viewAs={list.canViewAs ? { value: list.personId, selfId: list.selfId, onChange: list.setViewAs } : null}
      />
      {!list.isLoading && !hasDueWork && !list.error ? (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-card px-4 py-4 text-sm sm:px-5">
          <CircleCheck className="size-5 shrink-0 text-status-done" aria-hidden="true" />
          <p className="min-w-0 text-muted-foreground">
            <span className="font-medium text-foreground">You're clear for today.</span>
            {filled[0] ? ` Next: ${filled[0].tasks[0].title}` : ""}
          </p>
        </div>
      ) : null}
      <RescheduleModal {...move.modal} />
      {list.isLoading ? (
        <div className="rounded-xl border border-border bg-card px-4 sm:px-5">
          <RowsSkeleton rows={6} />
        </div>
      ) : null}
      {list.isLoading || (list.error && filled.length === 0)
        ? null
        : list.sections.map((section) => (
            <MyTaskSectionList key={section.id} section={section} onMove={move.move} onDropTask={move.drop} movingId={move.movingId} />
          ))}
    </PageShell>
  );
}
