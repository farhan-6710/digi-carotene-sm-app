import { isId, isIdList } from "../checkId";
import { cleanText } from "../cleanText";
import { isExactTime } from "../dates";
import { isFilled } from "../isFilled";

// Urgent is not in the form, but tasks may have it
const PRIORITIES = ["low", "medium", "high", "urgent"];
const TYPES = ["design", "video_edit", "copy", "ads", "posting", "report", "meeting", "admin", "other"];

// The columns for the three kinds of project
export const PROJECT_COLUMNS = ["sm_project_id", "dev_project_id", "other_project_id"];

// Why the due time can't be saved, or null
export function findDueProblem({ due_at, due_has_time }) {
  return isExactTime(due_at) && typeof due_has_time === "boolean" ? null : "Select a valid due time.";
}

// Why the project can't be saved, or null. A task belongs to exactly one project of the three kinds
export function findTaskProjectProblem(body) {
  const ids = PROJECT_COLUMNS.map((name) => body[name]).filter(Boolean);
  if (!ids.length) return "Select a project.";
  if (ids.length > 1) return "A task can belong to only one project.";
  return isId(ids[0]) ? null : "Pick a project from the list.";
}

// Why these people can't be saved, or null
function findPeopleProblem(body) {
  const { assignee_ids = [], follower_ids = [] } = body;
  if (![assignee_ids, follower_ids].every(isIdList)) return "Pick people from the list.";
  if (body.assignee_ids !== undefined && !assignee_ids.length) {
    return `Assign the ${body.is_subtask ? "subtask" : "task"} to at least one teammate.`;
  }
  return null;
}

// Why this task or subtask can't be saved, or null when it can. A value that was not sent stays as it is
export function findTaskProblem(body) {
  const { title, description, priority, type, client_visible, due_at, due_has_time } = body;
  if (title !== undefined && !isFilled(title)) return "Enter a task name.";
  if (description != null && typeof description !== "string") return "The description is not valid.";
  if (priority !== undefined && !PRIORITIES.includes(priority)) return "Pick a priority from the list.";
  if (type !== undefined && !TYPES.includes(type)) return "Pick a type from the list.";
  if (client_visible !== undefined && typeof client_visible !== "boolean") return "Pick if the client can see this task.";
  const hasDue = due_at !== undefined || due_has_time !== undefined;
  return (hasDue ? findDueProblem(body) : null) ?? findPeopleProblem(body);
}

// The columns to save. A value that was not sent is undefined, and the database keeps what it has
export function toTaskColumns(body) {
  return {
    title: body.title?.trim(),
    description: body.description === undefined ? undefined : cleanText(body.description),
    priority: body.priority,
    type: body.type,
    client_visible: body.client_visible,
    due_at: body.due_at,
    due_has_time: body.due_has_time,
  };
}

// The three project columns: the chosen project, and null in the other two
export const toTaskProjectColumns = (body) => Object.fromEntries(PROJECT_COLUMNS.map((name) => [name, body[name] || null]));
