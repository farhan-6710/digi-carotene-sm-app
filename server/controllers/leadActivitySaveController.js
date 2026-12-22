import {
  findCallProblem,
  findMeetingProblem,
  findTaskProblem,
  toCallColumns,
  toMeetingColumns,
  toTaskColumns,
} from "../lib/leadActivityColumns";

// Log a call that just happened: { outcome, duration_minutes, note, owner_id }.
// The database also counts it as the first contact with the lead
export async function createLeadCall(req, res) {
  const problem = findCallProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  await res.locals.supabase
    .from("lead_calls")
    .insert({ ...toCallColumns(req.body), lead_id: req.params.id })
    .throwOnError();
  res.status(201).json({ success: true });
}

// Schedule a meeting with a lead
export async function createLeadMeeting(req, res) {
  const problem = findMeetingProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  await res.locals.supabase
    .from("lead_meetings")
    .insert({ ...toMeetingColumns(req.body), lead_id: req.params.id })
    .throwOnError();
  res.status(201).json({ success: true });
}

// Add a task to a lead: { title, eta_date, eta_time, priority, owner_id }
export async function createLeadTask(req, res) {
  const problem = findTaskProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  await res.locals.supabase
    .from("lead_tasks")
    .insert({ ...toTaskColumns(req.body), lead_id: req.params.id })
    .throwOnError();
  res.status(201).json({ success: true });
}
