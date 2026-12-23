import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { AddFilesButton } from "@/components/tasks/AddFilesButton";
import { AttachmentItem } from "@/components/tasks/AttachmentItem";
import { DeleteAttachmentDialog } from "@/components/tasks/DeleteAttachmentDialog";
import { FileDropZone } from "@/components/tasks/FileDropZone";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { MAX_ATTACHMENT_BYTES } from "@/constants/tasks/attachments";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchTaskAttachments } from "@/services/tasks/taskAttachmentsService";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { showToast } from "@/utils/shared/showToast";
import { canDeleteAttachment, formatFileSize } from "@/utils/tasks/attachmentFiles";
import { uploadTaskFiles } from "@/utils/tasks/uploadTaskFiles";

const NO_FILES = [];
const EMPTY_TEXT = `No files yet. Add them with the button or drop them here, up to ${formatFileSize(MAX_ATTACHMENT_BYTES)} each.`;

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

  const viewer = { teamMemberId, isManager: isAdminOrManagerRole(teamRole) };

  const canAdd = Boolean(teamMemberId);

  return (
    <FileDropZone onFiles={uploadMutation.mutate} disabled={!canAdd || uploadMutation.isPending}>
      <TaskPanel
        title="Files"
        count={files.length > 0 ? files.length : undefined}
        aside={canAdd ? <AddFilesButton onFiles={uploadMutation.mutate} isUploading={uploadMutation.isPending} /> : null}
      >
        {filesQuery.isError ? (
          <ErrorBanner message={filesQuery.error.message} onRetry={() => void filesQuery.refetch()} />
        ) : null}
        {filesQuery.isPending ? <RowsSkeleton rows={2} /> : null}
        {filesQuery.isSuccess && files.length === 0 ? <p className="text-muted-foreground">{canAdd ? EMPTY_TEXT : "No files yet."}</p> : null}
        {files.length > 0 ? (
          <PagedList
            className="space-y-1.5"
            rows={files}
            renderRow={(file) => (
              <AttachmentItem
                key={file.id}
                attachment={file}
                canDelete={canDeleteAttachment(file, viewer)}
                onDelete={setToDelete}
              />
            )}
          />
        ) : null}
        <DeleteAttachmentDialog file={toDelete} taskId={task.id} onClose={() => setToDelete(null)} />
      </TaskPanel>
    </FileDropZone>
  );
}
