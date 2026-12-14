import { DrawerSubtask } from "@/features/tasks-management/components/DrawerSubtask";
import { DrawerTask } from "@/features/tasks-management/components/DrawerTask";
import { useTaskDrawer } from "@/features/tasks-management/hooks/useTaskDrawer";
import type { TaskDrawerProps } from "@/features/tasks-management/types/taskDrawer";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { Sheet, SheetContent, SheetTitle } from "@/shared/ui/sheet";

export function TaskDrawer({ keys, onChanged }: TaskDrawerProps) {
  const { openKey, close, taskRef, isLoading, error } = useTaskDrawer(keys);

  return (
    <Sheet open={Boolean(openKey)} onOpenChange={(open) => (open ? undefined : close())}>
      <SheetContent
        aria-describedby={undefined}
        className="w-full gap-0 overflow-y-auto p-4 data-[side=right]:w-full data-[side=right]:sm:max-w-[720px] sm:p-6"
      >
        <SheetTitle className="sr-only">Task {openKey}</SheetTitle>
        {isLoading ? <LoadingSpinner /> : null}
        {!isLoading && !taskRef ? <p className="text-muted-foreground">{error ?? "Task not found."}</p> : null}
        {!isLoading && taskRef?.parent_id ? (
          <DrawerSubtask key={taskRef.id} taskId={taskRef.parent_id} subtaskId={taskRef.id} onChanged={onChanged} />
        ) : null}
        {!isLoading && taskRef && !taskRef.parent_id ? (
          <DrawerTask key={taskRef.id} taskId={taskRef.id} onChanged={onChanged} />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
