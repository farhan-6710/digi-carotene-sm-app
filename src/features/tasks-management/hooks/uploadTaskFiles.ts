import { ATTACHMENTS_CHANGED_EVENT } from "@/features/tasks-management/constants/attachments";
import { uploadTaskAttachment } from "@/services/tasks/taskAttachmentsService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/**
 * Uploads files one by one. A failed file gets its own error toast and does not stop the rest.
 * Tells open lists to reload. Returns how many files were added.
 */
export async function uploadTaskFiles(input: {
  taskId: string;
  files: File[];
  teamMemberId: string;
  commentId?: string | null;
}): Promise<number> {
  const { files, ...rest } = input;
  let added = 0;
  for (const file of files) {
    try {
      await uploadTaskAttachment({ ...rest, file });
      added += 1;
    } catch (caught) {
      showToast("error", errorMessage(caught, `Could not upload "${file.name}".`));
    }
  }
  if (added > 0) window.dispatchEvent(new Event(ATTACHMENTS_CHANGED_EVENT));
  return added;
}
