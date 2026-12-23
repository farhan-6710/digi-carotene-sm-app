import { createTaskAttachment, createUploadLink, sendFileToStorage } from "@/services/tasks/taskAttachmentsService";
import { showToast } from "@/utils/shared/showToast";

// Add files to a task, or to a comment with commentId, one after another. A file that fails gets its own message and
// does not stop the rest. Returns how many were added
export async function uploadTaskFiles({ taskId, commentId = null, files }) {
  let added = 0;
  for (const file of files) {
    const details = { file_name: file.name, size_bytes: file.size };
    try {
      const { url, storage_path } = await createUploadLink(taskId, details);
      await sendFileToStorage(url, file);
      await createTaskAttachment(taskId, { ...details, storage_path, mime_type: file.type, comment_id: commentId });
      added += 1;
    } catch (error) {
      showToast("error", error.message);
    }
  }
  return added;
}
