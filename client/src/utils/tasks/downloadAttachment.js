import { getAttachmentDownloadUrl } from "@/services/tasks/taskAttachmentsService";
import { errorMessage } from "@/utils/shared/errorMessage";
import { showToast } from "@/utils/shared/showToast";

/** Starts a download with a fresh short-lived link. */
export async function downloadAttachment(attachment) {
  try {
    window.location.assign(await getAttachmentDownloadUrl(attachment.storage_path, attachment.file_name));
  } catch (caught) {
    showToast("error", errorMessage(caught, "Could not download the file."));
  }
}
