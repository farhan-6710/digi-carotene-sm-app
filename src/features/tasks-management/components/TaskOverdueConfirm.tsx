import type { TaskOverdueConfirmProps } from "@/features/tasks-management/types/taskDialog";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

/** A new task whose ETA has passed is allowed, after a question. */
export function TaskOverdueConfirm({ open, onOpenChange, onConfirm }: TaskOverdueConfirmProps) {
  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title="Create as overdue?"
      description="That ETA has already passed, so the task will start out overdue."
      confirmLabel="Create task"
      onConfirm={async () => {
        onOpenChange(false);
        onConfirm();
      }}
    />
  );
}
