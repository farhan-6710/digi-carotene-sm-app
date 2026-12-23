import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

// Asks before deleting a message
export function TaskChatDeleteConfirm({ open, onOpenChange, loading, onConfirm }) {
  return (
    <ConfirmDialog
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
