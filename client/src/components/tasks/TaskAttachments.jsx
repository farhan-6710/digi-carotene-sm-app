import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { AttachmentItem } from "@/components/tasks/AttachmentItem";
import { FileDropZone } from "@/components/tasks/FileDropZone";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { MAX_ATTACHMENT_BYTES } from "@/constants/tasks/attachments";
import { useAuth } from "@/hooks/auth/useAuth";
import { deleteTaskAttachment, fetchTaskAttachments } from "@/services/tasks/taskAttachmentsService";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { showToast } from "@/utils/shared/showToast";
import { canDeleteAttachment, formatFileSize } from "@/utils/tasks/attachmentFiles";
import { uploadTaskFiles } from "@/utils/tasks/uploadTaskFiles";

const NO_FILES = [];
const HINT = `or drop files here (up to ${formatFileSize(MAX_ATTACHMENT_BYTES)} each)`;

// The files of an open task and of its comments: add, open, download and delete
export function TaskAttachments({ task }) {
  const queryClient = useQueryClient();
  const { teamMemberId, teamRole } = useAuth();
  const [toDelete, setToDelete] = useState(null);

  // Fetch the files using the tasks API
  const filesQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_ATTACHMENTS(task.id),
    queryFn: () => fetchTaskAttachments(task.id),
  });
  const files = filesQuery.data ?? NO_FILES;
  const reload = () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_ATTACHMENTS(task.id) });

  // Add files. Each one that fails has shown its own message
  const uploadMutation = useMutation({
    mutationFn: (newFiles) => uploadTaskFiles({ taskId: task.id, files: newFiles }),
    onSuccess: async (added) => {
      if (added === 0) return;
      showToast("success", added === 1 ? "File uploaded." : `${added} files uploaded.`);
      await reload();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTaskAttachment,
    onSuccess: async () => {
      await reload();
      showToast("success", "File deleted.");
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => setToDelete(null),
  });

  const viewer = { teamMemberId, isManager: isAdminOrManagerRole(teamRole) };

  return (
    <TaskPanel title="Attachments" count={files.length > 0 ? files.length : undefined}>
      {filesQuery.isError ? (
        <ErrorBanner message={filesQuery.error.message} onRetry={() => void filesQuery.refetch()} />
      ) : null}
      {teamMemberId ? <FileDropZone onFiles={uploadMutation.mutate} isBusy={uploadMutation.isPending} hint={HINT} /> : null}
      {filesQuery.isPending ? <RowsSkeleton rows={2} /> : null}
      {filesQuery.isSuccess && files.length === 0 ? <p className="text-sm text-muted-foreground">No files yet.</p> : null}
      <ul className="space-y-1.5">
        {files.map((file) => (
          <AttachmentItem
            key={file.id}
            attachment={file}
            canDelete={canDeleteAttachment(file, viewer)}
            onDelete={setToDelete}
            isDeleting={deleteMutation.isPending && deleteMutation.variables === file.id}
          />
        ))}
      </ul>
      <ConfirmationModal
        open={Boolean(toDelete)}
        onOpenChange={(open) => (open ? undefined : setToDelete(null))}
        title="Delete this file?"
        description={`"${toDelete?.file_name ?? ""}" will be removed from the task.`}
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(toDelete.id)}
      />
    </TaskPanel>
  );
}
