import { useState } from "react";
import { TaskPanel } from "@/components/tasks/TaskPanel";

import { AttachmentItem } from "@/components/tasks/AttachmentItem";
import { useTaskAttachments } from "@/hooks/tasks/useTaskAttachments";
import { formatFileSize } from "@/utils/tasks/attachmentFiles";
import { MAX_ATTACHMENT_BYTES } from "@/constants/tasks/attachments";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FileDropZone } from "@/components/tasks/FileDropZone";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";

export function TaskAttachments({ task }) {
  const files = useTaskAttachments(task.id, task.version);
  const [toDelete, setToDelete] = useState(null);
  const { attachments, isLoading, error } = files;

  return (
    <TaskPanel title="Attachments" count={attachments.length > 0 ? attachments.length : undefined}>
      {error ? <ErrorBanner message={error} /> : null}
      {files.canUpload ? (
        <FileDropZone onFiles={(list) => void files.upload(list)} isBusy={files.isUploading} hint={`or drop files here (up to ${formatFileSize(MAX_ATTACHMENT_BYTES)} each)`} />
      ) : null}
      {isLoading && attachments.length === 0 ? <RowsSkeleton rows={2} /> : null}
      {!isLoading && !error && attachments.length === 0 ? <p className="text-sm text-muted-foreground">No files yet.</p> : null}
      <ul className="space-y-1.5">
        {attachments.map((item) => (
          <AttachmentItem key={item.id} attachment={item} canDelete={files.canDelete(item)} onDelete={setToDelete} isDeleting={files.isDeleting(item)} />
        ))}
      </ul>
      <ConfirmationModal
        open={Boolean(toDelete)} onOpenChange={(open) => (open ? undefined : setToDelete(null))}
        title="Delete this file?" description={`"${toDelete?.file_name ?? ""}" will be removed from the task.`}
        confirmLabel="Delete" confirmVariant="destructive" loading={toDelete ? files.isDeleting(toDelete) : false}
        onConfirm={async () => {
          if (toDelete) await files.remove(toDelete);
          setToDelete(null);
        }}
      />
    </TaskPanel>
  );
}
