import type { TaskAttachment } from "@/features/tasks-management/types/attachments";
import { getAttachmentDownloadUrl } from "@/services/tasks/taskAttachmentsService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Starts a download with a fresh short-lived link. */
export async function downloadAttachment(attachment: TaskAttachment): Promise<void> {
  try {
    window.location.assign(await getAttachmentDownloadUrl(attachment.storage_path, attachment.file_name));
  } catch (caught) {
    showToast("error", errorMessage(caught, "Could not download the file."));
  }
}
