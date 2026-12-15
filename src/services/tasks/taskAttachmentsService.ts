import {
  ATTACHMENT_DOWNLOAD_URL_SECONDS, ATTACHMENT_PREVIEW_URL_SECONDS,
} from "@/features/tasks-management/constants/attachments";
import type { TaskAttachment } from "@/features/tasks-management/types/attachments";
import { buildStoragePath, fileSizeError } from "@/features/tasks-management/utils/attachmentFiles";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

const { TABLE, BUCKET, SELECT } = DB.TASK_ATTACHMENTS;

export async function fetchTaskAttachments(taskId: string): Promise<TaskAttachment[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select(SELECT)
    .eq("task_id", taskId)
    .is("deleted_at", null)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as unknown as TaskAttachment[];
}

/** Checks the size, stores the file, then adds its row. A failed row removes the stored file again. */
export async function uploadTaskAttachment(input: {
  taskId: string;
  file: File;
  teamMemberId: string;
  commentId?: string | null;
}): Promise<void> {
  const { taskId, file, teamMemberId, commentId } = input;
  const sizeError = fileSizeError(file);
  if (sizeError) throw new Error(sizeError);

  const storagePath = buildStoragePath(taskId, file.name, crypto.randomUUID());
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, { contentType: file.type || undefined });
  if (uploadError) throw uploadError;

  const { error } = await supabase.from(TABLE).insert({
    task_id: taskId,
    comment_id: commentId ?? null,
    storage_path: storagePath,
    file_name: file.name,
    mime_type: file.type || null,
    size_bytes: file.size,
    uploaded_by: teamMemberId,
  });
  if (error) {
    await supabase.storage.from(BUCKET).remove([storagePath]);
    throw error;
  }
}

/** Soft delete: the row is hidden; the stored file stays. */
export async function deleteTaskAttachment(attachmentId: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE)
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", attachmentId);

  if (error) throw error;
}

async function signedUrl(path: string, seconds: number, downloadAs?: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, seconds, downloadAs ? { download: downloadAs } : undefined);
  if (error) throw error;
  return data.signedUrl;
}

/** Short-lived link for showing a file in the page. */
export const getAttachmentPreviewUrl = (path: string) => signedUrl(path, ATTACHMENT_PREVIEW_URL_SECONDS);

/** Short-lived link that saves the file under its own name. */
export const getAttachmentDownloadUrl = (path: string, fileName: string) =>
  signedUrl(path, ATTACHMENT_DOWNLOAD_URL_SECONDS, fileName);
