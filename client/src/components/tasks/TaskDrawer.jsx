import { SubtaskView } from "@/components/tasks/SubtaskView";
import { TaskView } from "@/components/tasks/TaskView";
import { buildSubtaskDetailPath, buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { useTaskDrawer } from "@/hooks/tasks/useTaskDrawer";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

export function TaskDrawer({ keys, onChanged }) {
  const { openKey, close, taskRef, isLoading, error } = useTaskDrawer(keys);

  return (
    <Sheet open={Boolean(openKey)} onOpenChange={(open) => (open ? undefined : close())}>
      <SheetContent
        aria-describedby={undefined}
        // Escape inside a text field cancels the edit, not the drawer.
        onEscapeKeyDown={(event) => (event.target instanceof HTMLInputElement ? event.preventDefault() : undefined)}
        className="w-full gap-0 overflow-y-auto p-4 data-[side=right]:w-full data-[side=right]:sm:max-w-[720px] sm:p-6"
      >
        <SheetTitle className="sr-only">Task {openKey}</SheetTitle>
        {isLoading ? <RowsSkeleton rows={8} /> : null}
        {!isLoading && !taskRef ? <p className="text-muted-foreground">{error ?? "Task not found."}</p> : null}
        {!isLoading && taskRef?.parent_id ? (
          <SubtaskView
            key={taskRef.id} taskId={taskRef.id} parentId={taskRef.parent_id} taskKey={taskRef.key}
            pagePath={buildSubtaskDetailPath(taskRef.parent_id, taskRef.id)} onChanged={onChanged} onDeleted={close}
          />
        ) : null}
        {!isLoading && taskRef && !taskRef.parent_id ? (
          <TaskView
            key={taskRef.id} taskId={taskRef.id} taskKey={taskRef.key}
            pagePath={buildTaskDetailPath(taskRef.key)} onChanged={onChanged} onDeleted={close}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
