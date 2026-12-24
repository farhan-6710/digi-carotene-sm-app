import { getClientId, getTeamMemberId } from "../lib/signedInUser";

// How many of the latest messages each list is made from
const LATEST = 40;

// Who wrote a message: a team member or a client
const AUTHOR = `author_team_member_id, author_client_id,
  author:dc_team_members!author_team_member_id ( member_name ), author_client:dc_clients!author_client_id ( client_name )`;

// The messages of tasks and of projects, with the task or project they are about.
// !inner leaves out those of a task or project that the person may no longer open
const selectTaskComments = (supabase) =>
  supabase
    .from("dc_task_comments")
    .select(`id, body, created_at, ${AUTHOR}, about:dc_tasks!inner ( id, title )`)
    .is("deleted_at", null);
const selectProjectMessages = (supabase) =>
  supabase.from("dc_project_messages").select(`id, body, created_at, ${AUTHOR}, about:dc_sm_projects!inner ( id, title:project_name )`);

// Run a query for its latest messages, newest first
async function getLatest(query) {
  const { data } = await query.order("created_at", { ascending: false }).limit(LATEST).throwOnError();
  return data;
}

const newestFirst = (messages) => messages.toSorted((a, b) => new Date(b.created_at) - new Date(a.created_at));

// The latest messages of the tasks or projects where the person wrote, from everybody. Their own come along, in case
// the newest messages are all from one busy chat
async function getLatestWhereIWrote(selectMessages, supabase, author, personId, aboutColumn) {
  const mine = await getLatest(selectMessages(supabase).eq(author, personId));
  if (mine.length === 0) return [];
  const aboutIds = [...new Set(mine.map((message) => message.about.id))];
  const everybody = await getLatest(selectMessages(supabase).in(aboutColumn, aboutIds));
  return newestFirst([...everybody, ...mine]);
}

// A row of the chat window: the message, who wrote it, and the task or project to open (about_id)
const toChat = (message, kind, personId) => ({
  id: message.id,
  message_id: message.id,
  kind,
  about_id: message.about.id,
  title: message.about.title ?? (kind === "task" ? "Task" : "Project"),
  body: message.body,
  created_at: message.created_at,
  author_name: message.author?.member_name ?? message.author_client?.client_name ?? "Someone",
  is_client: Boolean(message.author_client_id),
  is_mine: [message.author_team_member_id, message.author_client_id].includes(personId),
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
    getLatestWhereIWrote(selectProjectMessages, supabase, author, personId, "sm_project_id"),
    getLatestWhereIWrote(selectTaskComments, supabase, author, personId, "task_id"),
    getLatest(selectProjectMessages(supabase).contains(mentioned, [personId])),
    getLatest(selectTaskComments(supabase).contains(mentioned, [personId])),
  ]);

  const toProjectChat = (message) => toChat(message, "project", personId);
  const toTaskChat = (message) => toChat(message, "task", personId);
  res.json({
    projects: onePerChat(projects.map(toProjectChat)),
    tasks: onePerChat(tasks.map(toTaskChat)),
    mentions: newestFirst([...projectMentions.map(toProjectChat), ...taskMentions.map(toTaskChat)]),
  });
}
