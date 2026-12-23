import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

// A new task whose due time has passed is allowed, after a question
export function TaskLateConfirm({ open, onOpenChange, onConfirm }) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add a late task?"
      description="This due time has already passed, so the task will be late from the start."
      confirmLabel="Add task"
      onConfirm={() => {
        onOpenChange(false);
        onConfirm();
      }}
    />
  );
}
