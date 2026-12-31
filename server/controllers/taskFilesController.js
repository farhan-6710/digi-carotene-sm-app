import { FILE_TYPES, getFileType } from "../lib/files/fileTypes";
import { hasBytes, MB } from "../lib/files/readUpload";
import { getFilePath, removeLeftoverFiles, TASK_FILES_BUCKET } from "../lib/files/taskFiles";
import { getClientId, getTeamMemberId } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

// The limits. The screen gets them together with the files, so they stand only here
export const MAX_FILE_BYTES = 10 * MB;
const MAX_FILES = 20;
const MAX_NAME_LENGTH = 200;
const LIMITS = { max_bytes: MAX_FILE_BYTES, max_files: MAX_FILES, endings: Object.keys(FILE_TYPES) };

// How long a link to a file works
const LINK_SECONDS = 10 * 60;

const COLUMNS = `id, file_name, size_bytes, created_at, author_team_member_id, author_client_id,
  author:dc_team_members!author_team_member_id ( member_name ),
  author_client:dc_clients!author_client_id ( client_name )`;
const NOT_FOUND = { error: "File not found." };

// The name of the file comes in a header, because the body is the file itself
function readFileName(req) {
  try {
    return decodeURIComponent(req.headers["x-file-name"] ?? "").trim();
  } catch {
    return "";
  }
}

// Why this file can't be saved, or null when it can
function findProblem(fileName, body) {
  if (!fileName || fileName.length > MAX_NAME_LENGTH) return `The name of a file needs 1 to ${MAX_NAME_LENGTH} characters.`;
  if (!getFileType(fileName)) return "This type of file is not allowed. Use an image, PDF, Office file, text, CSV, ZIP or video.";
  if (!hasBytes(body)) return "The file is empty.";
  return null;
}

// Get the files of a task, the newest first, with the limits for a new one. The database decides who may read them
export async function getTaskFiles(req, res) {
  const { data: files } = await res.locals.supabase
    .from("dc_task_files")
    .select(COLUMNS)
    .eq("task_id", req.params.id)
    .order("created_at", { ascending: false })
    .order("id")
    .throwOnError();
  res.json({ files, limits: LIMITS });
}

// Add a file to a task. The row comes first, because storage takes a file only from the person in its row
export async function createTaskFile(req, res) {
  const { supabase } = res.locals;
  const file_name = readFileName(req);
  const problem = findProblem(file_name, req.body);
  if (problem) return res.status(400).json({ error: problem });

  const teamMemberId = await getTeamMemberId(res.locals);
  const clientId = teamMemberId ? null : await getClientId(res.locals);
  if (!teamMemberId && !clientId) return res.status(403).json({ error: "Only team members and clients can add files." });

  const task_id = req.params.id;
  const [{ data: task }, { count }] = await Promise.all([
    supabase.from("dc_tasks").select("id").eq("id", task_id).maybeSingle().throwOnError(),
    supabase.from("dc_task_files").select("id", { count: "exact", head: true }).eq("task_id", task_id).throwOnError(),
  ]);
  if (!task) return res.status(404).json({ error: "Task not found." });
  if (count >= MAX_FILES) return res.status(400).json({ error: `A task can have at most ${MAX_FILES} files.` });

  const { data: file } = await supabase
    .from("dc_task_files")
    .insert({ task_id, file_name, size_bytes: req.body.length, author_team_member_id: teamMemberId, author_client_id: clientId })
    .select(COLUMNS)
    .single()
    .throwOnError();

  const { error } = await supabase.storage
    .from(TASK_FILES_BUCKET)
    .upload(await getFilePath(supabase, file.id), req.body, { contentType: getFileType(file_name) });
  if (error) {
    console.error(`A task file was not saved in storage: ${error.message}`);
    await supabase.from("dc_task_files").delete().eq("id", file.id).throwOnError();
    return res.status(502).json({ error: "The file could not be saved. Try again." });
  }
  tellOrganisation(res.locals, "tasks-changed");
  res.status(201).json(file);
}

// Get the links to one file: { view_url, download_url }. Each works for a few minutes, without a login
export async function getTaskFileLinks(req, res) {
  const { supabase } = res.locals;
  const { data: file } = await supabase.from("dc_task_files").select("id, file_name").eq("id", req.params.id).maybeSingle().throwOnError();
  if (!file) return res.status(404).json(NOT_FOUND);

  const path = await getFilePath(supabase, file.id);
  const bucket = supabase.storage.from(TASK_FILES_BUCKET);
  const [view, download] = await Promise.all([
    bucket.createSignedUrl(path, LINK_SECONDS),
    bucket.createSignedUrl(path, LINK_SECONDS, { download: file.file_name }),
  ]);
  const error = view.error ?? download.error;
  if (error) {
    console.error(`A task file did not open: ${error.message}`);
    return res.status(502).json({ error: "The file could not be opened. Try again." });
  }
  res.json({ view_url: view.data.signedUrl, download_url: download.data.signedUrl });
}

// Delete a file: its row first, where the database decides who may. Then nobody can open it, and storage follows
export async function deleteTaskFile(req, res) {
  const { data } = await res.locals.supabase.from("dc_task_files").delete().eq("id", req.params.id).select("id").throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  tellOrganisation(res.locals, "tasks-changed");
  removeLeftoverFiles(res.locals);
  res.json({ success: true });
}
