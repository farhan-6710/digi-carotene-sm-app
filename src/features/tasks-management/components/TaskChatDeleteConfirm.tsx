import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

type TaskChatDeleteConfirmProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading: boolean;
  onConfirm: () => void | Promise<void>;
};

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
