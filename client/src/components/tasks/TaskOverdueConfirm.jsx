import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

// A new task whose ETA has passed is allowed, after a question
export function TaskOverdueConfirm({ open, onOpenChange, onConfirm }) {
  return (
    <ConfirmDialog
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
