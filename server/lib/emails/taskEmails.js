import { emailTeam, sendInBackground } from "./emailTeam";

const TASKS_PATH = "/team-portal/tasks";
const COLUMNS = `id, title, status, parent_id, reviewer_id,
  task_assignees:dc_task_assignees ( team_member_id )`;

// The teammates on a task now. Read them before a change, to know who is new after it. Null when there are no emails,
// and after an error, which is only logged, because the change itself can still be saved
export async function getAssigneeIds(supabase, taskId) {
  if (!process.env.RESEND_API_KEY) return null;
  const { data, error } = await supabase.from("dc_task_assignees").select("team_member_id").eq("task_id", taskId);
  if (error) console.error(`The people of a task could not be read: ${error.message}`);
  return data?.map((row) => row.team_member_id) ?? null;
}

async function getTasks({ supabase }, taskIds) {
  const { data } = await supabase.from("dc_tasks").select(COLUMNS).in("id", taskIds).throwOnError();
  return data;
}

// The page of a task or subtask
const findTaskPath = ({ id, parent_id }) =>
  parent_id ? `${TASKS_PATH}/${parent_id}/subtasks/${id}` : `${TASKS_PATH}/${id}`;

// Send each person one email about these tasks: "put you on" the task "Banner", or 5 tasks
async function sendTaskEmails(locals, memberIds, tasks, action) {
  if (!tasks.length) return;
  const isOne = tasks.length === 1;
  await emailTeam({
    locals,
    memberIds,
    permission: "tasks.read",
    words: `${action} ${isOne ? `the task "${tasks[0].title}"` : `${tasks.length} tasks`}`,
    path: isOne ? findTaskPath(tasks[0]) : TASKS_PATH,
  });
}

// Email the people who are new on these tasks. A closed task has nothing left to do, so it is left out
export function emailNewAssignees(locals, taskIds, memberIds) {
  if (!taskIds.length || !memberIds.length) return;
  sendInBackground(async () => {
    const tasks = await getTasks(locals, taskIds);
    const openTasks = tasks.filter((task) => !["done", "cancelled"].includes(task.status));
    await sendTaskEmails(locals, memberIds, openTasks, "put you on");
  });
}

// Email the reviewers of those tasks that are in review now
export function emailReviewers(locals, taskIds) {
  if (!taskIds.length) return;
  sendInBackground(async () => {
    const tasks = (await getTasks(locals, taskIds)).filter((task) => task.status === "in_review" && task.reviewer_id);
    for (const reviewerId of new Set(tasks.map((task) => task.reviewer_id))) {
      const ownTasks = tasks.filter((task) => task.reviewer_id === reviewerId);
      await sendTaskEmails(locals, [reviewerId], ownTasks, "asks you to review");
    }
  });
}

// Email the people on these tasks that the reviewer asked for changes
export function emailChangesRequested(locals, taskIds) {
  if (!taskIds.length) return;
  sendInBackground(async () => {
    const tasks = await getTasks(locals, taskIds);
    const isOn = (task, memberId) => task.task_assignees.some((row) => row.team_member_id === memberId);
    const memberIds = tasks.flatMap((task) => task.task_assignees.map((row) => row.team_member_id));
    for (const memberId of new Set(memberIds)) {
      const ownTasks = tasks.filter((task) => isOn(task, memberId));
      await sendTaskEmails(locals, [memberId], ownTasks, "asked for changes in");
    }
  });
}
