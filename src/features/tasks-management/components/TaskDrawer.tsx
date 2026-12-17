import { SubtaskView } from "@/features/tasks-management/components/SubtaskView";
import { TaskView } from "@/features/tasks-management/components/TaskView";
import { buildSubtaskDetailPath, buildTaskDetailPath } from "@/features/tasks-management/constants/routes";
import { useTaskDrawer } from "@/features/tasks-management/hooks/useTaskDrawer";
import type { TaskDrawerProps } from "@/features/tasks-management/types/taskDrawer";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { Sheet, SheetContent, SheetTitle } from "@/shared/ui/sheet";

export function TaskDrawer({ keys, onChanged }: TaskDrawerProps) {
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
