import { randomUUID } from "node:crypto";

import { isId } from "../lib/checkId";
import { cleanText } from "../lib/cleanText";
import { getTeamMemberId } from "../lib/signedInUser";

const BUCKET = "task-attachments";
const TEAM_ONLY = { error: "Only a teammate can add files." };

// The largest file that the bucket accepts
const MB = 1024 * 1024;
const MAX_BYTES = 50 * MB;

const formatSize = (bytes) => (bytes < 1024 * MB ? `${Math.round(bytes / MB)} MB` : `${(bytes / MB / 1024).toFixed(1)} GB`);

// Why this file can't be added, or null when it can
function findProblem({ file_name, size_bytes }) {
  if (typeof file_name !== "string" || !Number.isInteger(size_bytes) || size_bytes < 0) return "The request is not valid.";
  if (size_bytes === 0) return `"${file_name}" is empty.`;
  if (size_bytes > MAX_BYTES) return `"${file_name}" is ${formatSize(size_bytes)}. Files can be up to 50 MB.`;
  return null;
}

// Where a file is kept: {task id}/{unique id}-{safe file name}. The rules of the bucket check the task id
export function buildStoragePath(taskId, fileName, uniqueId) {
  const safeName = fileName.replace(/[^\w.-]+/g, "_").slice(-100) || "file";
  return `${taskId}/${uniqueId}-${safeName}`;
}

// True for a path that buildStoragePath made for this task
function isPathOfTask(path, taskId) {
  const [folder, name = "", ...rest] = String(path).split("/");
  return folder === taskId && isId(name.slice(0, 36)) && /^-[\w.-]{1,100}$/.test(name.slice(36)) && rest.length === 0;
}

// Get a link that takes one file: { file_name, size_bytes }. The browser sends the file straight to Supabase Storage,
// then adds it to the task with createTaskAttachment. Answers { url, storage_path }
export async function createUploadLink(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });
  if (!(await getTeamMemberId(res.locals))) return res.status(403).json(TEAM_ONLY);

  const { supabase } = res.locals;
  const { data: task } = await supabase.from("dc_tasks").select("id").eq("id", req.params.id).maybeSingle().throwOnError();
  if (!task) return res.status(404).json({ error: "Task not found." });

  const storage_path = buildStoragePath(task.id, req.body.file_name, randomUUID());
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(storage_path);
  if (error) throw error;
  res.status(201).json({ url: data.signedUrl, storage_path });
}

// Add an uploaded file to a task, or to one of its comments with comment_id
export async function createTaskAttachment(req, res) {
  const { id: task_id } = req.params;
  const { storage_path, file_name, mime_type, size_bytes, comment_id = null } = req.body;
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });
  if (!isPathOfTask(storage_path, task_id)) return res.status(400).json({ error: "The request is not valid." });
  if (comment_id !== null && !isId(comment_id)) return res.status(404).json({ error: "Comment not found." });

  const { supabase } = res.locals;
  const uploaded_by = await getTeamMemberId(res.locals);
  if (!uploaded_by) return res.status(403).json(TEAM_ONLY);
  if (comment_id) {
    const { data: comment } = await supabase
      .from("dc_task_comments")
      .select("id")
      .eq("id", comment_id)
      .eq("task_id", task_id)
      .maybeSingle()
      .throwOnError();
    if (!comment) return res.status(404).json({ error: "Comment not found." });
  }

  await supabase
    .from("dc_task_attachments")
    .insert({ task_id, comment_id, storage_path, file_name, mime_type: cleanText(mime_type), size_bytes, uploaded_by })
    .throwOnError();
  res.status(201).json({ success: true });
}
