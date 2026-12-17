import { useState } from "react";
import { TaskPanel } from "@/features/tasks-management/components/TaskPanel";

import { AttachmentItem } from "@/features/tasks-management/components/AttachmentItem";
import { useTaskAttachments } from "@/features/tasks-management/hooks/useTaskAttachments";
import type { TaskAttachment, TaskAttachmentsProps } from "@/features/tasks-management/types/attachments";
import { formatFileSize } from "@/features/tasks-management/utils/attachmentFiles";
import { MAX_ATTACHMENT_BYTES } from "@/features/tasks-management/constants/attachments";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { FileDropZone } from "@/features/tasks-management/components/FileDropZone";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";

export function TaskAttachments({ task }: TaskAttachmentsProps) {
  const files = useTaskAttachments(task.id, task.version);
  const [toDelete, setToDelete] = useState<TaskAttachment | null>(null);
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
