import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

export function TaskChatDeleteConfirm({ open, onOpenChange, loading, onConfirm }) {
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
