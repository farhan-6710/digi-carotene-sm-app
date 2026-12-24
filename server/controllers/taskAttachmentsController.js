import { getAllRows } from "../lib/getAllRows";

const COLUMNS = `id, comment_id, file_name, mime_type, size_bytes, uploaded_by, created_at,
  uploader:dc_team_members ( member_name )`;
const NOT_FOUND = { error: "File not found." };

// How long a link works, in seconds. A download starts at once, so its link is shorter
const PREVIEW_SECONDS = 600;
const DOWNLOAD_SECONDS = 60;

// Get the files of a task and of its comments, oldest first
export async function getTaskAttachments(req, res) {
  const query = res.locals.supabase
    .from("dc_task_attachments")
    .select(COLUMNS)
    .eq("task_id", req.params.id)
    .is("deleted_at", null)
    .order("created_at")
    .order("id");
  res.json(await getAllRows(query));
}

// Get a short-lived link to one file: { url }. ?download=true gives one that saves the file under its own name
export async function getAttachmentLink(req, res) {
  const isDownload = req.query.download === "true";
  const { supabase } = res.locals;
  const { data: file } = await supabase
    .from("dc_task_attachments")
    .select("storage_path, file_name")
    .eq("id", req.params.id)
    .is("deleted_at", null)
    .maybeSingle()
    .throwOnError();
  if (!file) return res.status(404).json(NOT_FOUND);

  const { data, error } = await supabase.storage
    .from("task-attachments")
    .createSignedUrl(
      file.storage_path,
      isDownload ? DOWNLOAD_SECONDS : PREVIEW_SECONDS,
      isDownload ? { download: file.file_name } : undefined,
    );
  if (error?.status < 500) return res.status(404).json(NOT_FOUND); // the stored file is gone
  if (error) throw error;
  res.json({ url: data.signedUrl });
}

// Delete a file. The row is only hidden, and the stored file stays. Row level security allows the person who added it,
// and admins and managers
export async function deleteTaskAttachment(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_task_attachments")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("deleted_at", null)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}
