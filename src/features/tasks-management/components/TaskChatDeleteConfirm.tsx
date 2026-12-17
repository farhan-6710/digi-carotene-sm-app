import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import type { TaskChatDeleteConfirmProps } from "@/features/tasks-management/types/taskChatParts";

export function TaskChatDeleteConfirm({ open, onOpenChange, loading, onConfirm }: TaskChatDeleteConfirmProps) {
  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete comment?"
      description="This removes it from the chat. Replies to it stay visible."
      confirmLabel="Delete"
      confirmVariant="destructive"
      loading={loading}
      onConfirm={onConfirm}
    />
  );
}
