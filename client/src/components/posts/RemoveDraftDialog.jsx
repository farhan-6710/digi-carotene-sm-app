import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { formatPostScheduleLabel } from "@/utils/posts/postScheduleUtils";

// Asks before taking a post off the Add Posts page. draft: null when it is closed
export function RemoveDraftDialog({ draft, onClose, onRemove }) {
  const { year, month, day, time } = draft?.form.toBePostedOn ?? {};
  const label = draft ? formatPostScheduleLabel(year, month, day, time || "—") : "this post";

  return (
    <ConfirmationModal
      open={draft !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Remove this post?"
      description={`Remove ${label} from this batch? Unsaved details for that post will be lost.`}
      confirmLabel="Remove"
      confirmVariant="destructive"
      onConfirm={() => {
        onRemove();
        onClose();
      }}
    />
  );
}
