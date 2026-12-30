import { isId } from "../lib/checkId";
import { cleanText } from "../lib/cleanText";
import { findDueProblem } from "../lib/tasks/taskColumns";
import { emailChangesRequested, emailReviewers } from "../lib/emails/taskEmails";
import { tellOrganisation } from "../lib/tellOrganisation";

const ACTIONS = [
  "start", "send_for_review", "approve", "request_changes", "complete", "resume",
  "wait_on_client", "block", "reopen", "cancel",
];
const OVERRIDES = ["complete_anyway", "leave_open"];

// The database puts this in the details of its error when blockers or subtasks are still open:
// "open_items blockers subtasks"
const OPEN_ITEMS = "open_items";

// Change the status of a task or subtask: { action, note, reviewer_id, override }.
// The database checks who may do it and writes the messages. When open items stop it, `code` says which ones
export async function updateTaskStatus(req, res) {
  const { action, note, reviewer_id, override } = req.body;
  if (!ACTIONS.includes(action)) return res.status(400).json({ error: "Pick a status from the list." });
  if (reviewer_id && !isId(reviewer_id)) return res.status(400).json({ error: "Pick a reviewer from the list." });
  if (override && !OVERRIDES.includes(override)) return res.status(400).json({ error: "The request is not valid." });

  const { error } = await res.locals.supabase.rpc("dc_task_transition", {
    p_task_id: req.params.id,
    p_action: action,
    p_note: cleanText(note),
    p_reviewer_id: reviewer_id || null,
    p_override: override || null,
  });
  if (error?.details?.startsWith(OPEN_ITEMS)) {
    return res.status(409).json({ error: error.message, code: error.details });
  }
  if (error) throw error;
  tellOrganisation(res.locals, "tasks-changed");
  if (action === "send_for_review") emailReviewers(res.locals, [req.params.id]);
  if (action === "request_changes") emailChangesRequested(res.locals, [req.params.id]);
  res.json({ success: true });
}

// Give a task another due time: { due_at, due_has_time, reason }. The database wants a reason for an overdue task
export async function updateTaskDue(req, res) {
  const problem = findDueProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { due_at, due_has_time, reason } = req.body;
  await res.locals.supabase
    .rpc("dc_task_reschedule", {
      p_task_id: req.params.id,
      p_due_at: due_at,
      p_due_has_time: due_has_time,
      p_reason: cleanText(reason),
    })
    .throwOnError();
  tellOrganisation(res.locals, "tasks-changed");
  res.json({ success: true });
}
