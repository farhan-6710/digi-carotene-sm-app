import { getClientId } from "../lib/getClientId";
import { getTeamMemberId } from "../lib/getTeamMemberId";

// How many of the latest messages each list is made from
const LATEST = 40;

// The messages of tasks and of projects, with the task or project they are about.
// !inner leaves out those of a task or project that the person may no longer open
const selectTaskComments = (supabase) =>
  supabase
    .from("task_comments")
    .select("id, body, created_at, about:tasks!inner ( id, title )")
    .is("deleted_at", null);
const selectProjectMessages = (supabase) =>
  supabase.from("project_messages").select("id, body, created_at, about:sm_projects!inner ( id, title:project_name )");

// Run a query for its latest messages, newest first
async function getLatest(query) {
  const { data } = await query.order("created_at", { ascending: false }).limit(LATEST).throwOnError();
  return data;
}

// A row of the chat window. about_id is the task or project to open
const toTaskChat = ({ about, ...message }) => ({
  ...message,
  kind: "task",
  about_id: about.id,
  title: about.title ?? "Task",
});
const toProjectChat = ({ about, ...message }) => ({
  ...message,
  kind: "project",
  about_id: about.id,
  title: about.title ?? "Project",
});

// One row for each task or project, with its latest message. The row gets the id of the task or project
function onePerChat(chats) {
  const isLatest = (chat, index) => chats.findIndex((other) => other.about_id === chat.about_id) === index;
  return chats.filter(isLatest).map((chat) => ({ ...chat, id: chat.about_id }));
}

// Get the three lists of the chat window, newest first: the projects and tasks where the signed-in person
// wrote, and the messages that mention them
export async function getChats(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  const personId = teamMemberId ?? (await getClientId(res.locals));
  if (!personId) return res.json({ projects: [], tasks: [], mentions: [] });

  const { supabase } = res.locals;
  const author = teamMemberId ? "author_team_member_id" : "author_client_id";
  const mentioned = teamMemberId ? "mentioned_team_member_ids" : "mentioned_client_ids";

  const [projects, tasks, projectMentions, taskMentions] = await Promise.all([
    getLatest(selectProjectMessages(supabase).eq(author, personId)),
    getLatest(selectTaskComments(supabase).eq(author, personId)),
    getLatest(selectProjectMessages(supabase).contains(mentioned, [personId])),
    getLatest(selectTaskComments(supabase).contains(mentioned, [personId])),
  ]);

  const mentions = [...projectMentions.map(toProjectChat), ...taskMentions.map(toTaskChat)];
  res.json({
    projects: onePerChat(projects.map(toProjectChat)),
    tasks: onePerChat(tasks.map(toTaskChat)),
    mentions: mentions.toSorted((a, b) => new Date(b.created_at) - new Date(a.created_at)),
  });
}
