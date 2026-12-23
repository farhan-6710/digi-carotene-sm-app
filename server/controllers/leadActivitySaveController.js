import {
  findCallProblem,
  findMeetingProblem,
  findTaskProblem,
  toCallColumns,
  toMeetingColumns,
  toTaskColumns,
} from "../lib/leadActivityColumns";
import { sendMeetingInvites } from "../lib/sendMeetingInvites";

const MEETING_COLUMNS = "id, title, from_date, from_time, to_date, to_time, venue, meeting_link, attendee_ids";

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

// Schedule a meeting with a lead, then email its attendees. The meeting stays when an email fails.
// Answers { success, invites_sent, invites_failed, invite_error }
export async function createLeadMeeting(req, res) {
  const problem = findMeetingProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data: meeting } = await supabase
    .from("lead_meetings")
    .insert({ ...toMeetingColumns(req.body), lead_id: req.params.id })
    .select(MEETING_COLUMNS)
    .single()
    .throwOnError();
  res.status(201).json({ success: true, ...(await sendMeetingInvites(supabase, meeting)) });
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
