import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { formatPostScheduleLabel } from "@/utils/posts/postDateTime";

// Asks before taking a post off the Add posts page. draft: null when it is closed
export function RemoveDraftDialog({ draft, onClose, onRemove }) {
  const { year, month, day, time } = draft?.form.toBePostedOn ?? {};
  const label = draft ? formatPostScheduleLabel(year, month, day, time || "—") : "this post";

  return (
    <DeleteConfirmationModal
      open={draft !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Remove this post?"
      description={`The post for ${label} is not saved yet, so what you typed for it is lost.`}
      confirmLabel="Remove"
      onConfirm={() => {
        onRemove();
        onClose();
      }}
    />
  );
}
