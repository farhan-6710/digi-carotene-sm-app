import { isIdList } from "../lib/checkId";
import { emailChangesRequested, emailNewAssignees, emailReviewers } from "../lib/emails/taskEmails";
import { tellOrganisation } from "../lib/tellOrganisation";

// What each action needs. "restore" puts back the values that an earlier change answered as `previous`
const VALUES = {
  status: ["action", "note", "reviewer_id"],
  priority: ["priority"],
  due: ["due_at", "due_has_time", "shift_days"],
  reviewer: ["reviewer_id"],
  project: ["kind", "project_id"],
  assignee: ["team_member_id", "mode"],
};
const PREVIOUS = [
  "priority", "due_at", "due_has_time", "reviewer_id",
  "sm_project_id", "dev_project_id", "other_project_id", "team_member_ids",
];

// The texts that Postgres writes itself start in lower case. Those of our own rules are sentences for people
const POSTGRES_TEXT = /^[a-z]/;

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// Only the values we know, and only those that were sent
const pick = (values, names) =>
  Object.fromEntries(names.filter((name) => values[name] !== undefined).map((name) => [name, values[name]]));

// Email the people that a change of many tasks is for. An undo ("restore") emails nobody
function emailBulkChange(locals, action, values, savedResults) {
  const findIds = (results) => results.map((result) => result.task_id);
  if (action === "status" && values.action === "send_for_review") emailReviewers(locals, findIds(savedResults));
  if (action === "status" && values.action === "request_changes") emailChangesRequested(locals, findIds(savedResults));
  if (action === "reviewer") {
    const isNew = ({ previous }) => previous.reviewer_id !== values.reviewer_id;
    emailReviewers(locals, findIds(savedResults.filter(isNew)));
  }
  if (action === "assignee") {
    const isNew = ({ previous }) => !previous.team_member_ids.includes(values.team_member_id);
    emailNewAssignees(locals, findIds(savedResults.filter(isNew)), [values.team_member_id]);
  }
}

// Change many tasks at once: { ids, action, values }. The database checks every task as if it were changed alone.
// Answers one { task_id, ok, error, previous } per task
export async function updateTasksInBulk(req, res) {
  const { ids, action, values } = req.body;
  if (!isIdList(ids) || !ids.length) {
    return res.status(400).json({ error: "Select at least one task." });
  }
  if (action !== "restore" && !Object.hasOwn(VALUES, action)) {
    return res.status(400).json({ error: "Pick an action from the list." });
  }
  const isValid = isObject(values) && (action !== "restore" || ids.every((id) => isObject(values[id])));
  if (!isValid) return res.status(400).json({ error: "Some details are missing or not valid." });

  const newValues =
    action === "restore"
      ? Object.fromEntries(ids.map((id) => [id, pick(values[id], PREVIOUS)]))
      : pick(values, VALUES[action]);
  const { data } = await res.locals.supabase
    .rpc("dc_task_bulk", { p_task_ids: ids, p_action: action, p_payload: newValues })
    .throwOnError();
  if (data.some((result) => result.ok)) tellOrganisation(res.locals, "tasks-changed");
  emailBulkChange(res.locals, action, newValues, data.filter((result) => result.ok));

  // Log a raw database text, and send one that people understand
  const results = data.map((result) => {
    if (result.ok || !POSTGRES_TEXT.test(result.error)) return result;
    console.error(`Changing a task in bulk failed: ${result.error}`);
    return { ...result, error: "This change could not be saved." };
  });
  res.json(results);
}
