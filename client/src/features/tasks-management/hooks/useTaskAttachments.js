import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { ATTACHMENTS_CHANGED_EVENT } from "@/features/tasks-management/constants/attachments";
import { uploadTaskFiles } from "@/features/tasks-management/hooks/uploadTaskFiles";
import { canDeleteAttachment } from "@/features/tasks-management/utils/attachmentFiles";
import { deleteTaskAttachment, fetchTaskAttachments } from "@/services/tasks/taskAttachmentsService";
import { useFetch } from "@/shared/hooks/useFetch";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

const NONE = [];

/** A task's files: load (reloads when `refreshKey` changes or any list adds or removes a file), upload, delete. */
export function useTaskAttachments(taskId, refreshKey) {
  const { teamMemberId, teamRole } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  /** Files being deleted: their row shows a spinner. */
  const [deletingIds, setDeletingIds] = useState([]);
  // refreshKey only makes `load` a new function, which makes useFetch load again.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(() => fetchTaskAttachments(taskId), [taskId, refreshKey]);
  const { data, isLoading, error, reload } = useFetch(load, NONE);

  useEffect(() => {
    const onChanged = () => void reload();
    window.addEventListener(ATTACHMENTS_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(ATTACHMENTS_CHANGED_EVENT, onChanged);
  }, [reload]);

  const upload = async (files) => {
    if (!teamMemberId || files.length === 0) return;
    setIsUploading(true);
    const added = await uploadTaskFiles({ taskId, files, teamMemberId });
    setIsUploading(false);
    if (added > 0) showToast("success", added === 1 ? "File uploaded." : `${added} files uploaded.`);
  };

  const remove = async (attachment) => {
    setDeletingIds((ids) => [...ids, attachment.id]);
    try {
      await deleteTaskAttachment(attachment.id);
      await reload();
      showToast("success", "File deleted.");
    } catch (caught) {
      showToast("error", errorMessage(caught, "Could not delete the file."));
    } finally {
      setDeletingIds((ids) => ids.filter((id) => id !== attachment.id));
    }
  };

  const isManager = teamRole === "admin" || teamRole === "manager";
  const canDelete = (attachment) => canDeleteAttachment(attachment, { teamMemberId, isManager });

  const isDeleting = (attachment) => deletingIds.includes(attachment.id);

  return { attachments: data, isLoading, error, isUploading, isDeleting, canUpload: Boolean(teamMemberId), canDelete, upload, remove };
}
