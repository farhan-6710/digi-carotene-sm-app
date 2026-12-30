import {
  findCallProblem,
  findMeetingProblem,
  findLeadTaskProblem,
  toCallColumns,
  toMeetingColumns,
  toLeadTaskColumns,
} from "../lib/leads/leadActivityColumns";
import { findFollowUpProblem } from "../lib/leads/leadColumns";
import { saveNextFollowUp } from "../lib/leads/saveNextFollowUp";
import { sendMeetingInvites } from "../lib/emails/meetingEmails";

const MEETING_COLUMNS = "id, title, from_date, from_time, to_date, to_time, venue, meeting_link, attendee_ids";

// Save the next follow-up of a call that is already saved. False when it failed
async function trySaveFollowUp(supabase, leadId, followUp) {
  try {
    return await saveNextFollowUp(supabase, leadId, followUp);
  } catch (error) {
    console.error(`Follow-up of a logged call failed: ${error.message}`);
    return false;
  }
}

// Log a call that just happened: { outcome, duration_minutes, note, owner_id }, and the next follow_up when one is sent.
// The database also counts it as the first contact with the lead.
// The call stays when its follow-up fails, so nobody logs it twice. Answers { success, not_saved }
export async function createLeadCall(req, res) {
  const { follow_up } = req.body;
  const problem = findCallProblem(req.body) ?? (follow_up ? findFollowUpProblem(follow_up) : null);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  await supabase
    .from("dc_lead_calls")
    .insert({ ...toCallColumns(req.body), lead_id: req.params.id })
    .throwOnError();
  const isFollowUpSaved = !follow_up || (await trySaveFollowUp(supabase, req.params.id, follow_up));
  res.status(201).json({ success: true, not_saved: isFollowUpSaved ? [] : ["next follow-up"] });
}

// Schedule a meeting with a lead, then email its attendees. The meeting stays when an email fails.
// Answers { success, invites_sent, invites_failed, invite_error }
export async function createLeadMeeting(req, res) {
  const problem = findMeetingProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data: meeting } = await supabase
    .from("dc_lead_meetings")
    .insert({ ...toMeetingColumns(req.body), lead_id: req.params.id })
    .select(MEETING_COLUMNS)
    .single()
    .throwOnError();
  res.status(201).json({ success: true, ...(await sendMeetingInvites(supabase, meeting)) });
}

// Change a meeting that is still open, then email its attendees the new details. Answers the same as createLeadMeeting
export async function updateLeadMeeting(req, res) {
  const problem = findMeetingProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data } = await supabase
    .from("dc_lead_meetings")
    .update(toMeetingColumns(req.body))
    .eq("id", req.params.id)
    .neq("status", "completed")
    .select(MEETING_COLUMNS)
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "This meeting was not found, or you can't change it." });
  res.json({ success: true, ...(await sendMeetingInvites(supabase, data[0], { isChanged: true })) });
}

// Add a task to a lead: { title, eta_date, eta_time, priority, owner_id }
export async function createLeadTask(req, res) {
  const problem = findLeadTaskProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  await res.locals.supabase
    .from("dc_lead_tasks")
    .insert({ ...toLeadTaskColumns(req.body), lead_id: req.params.id })
    .throwOnError();
  res.status(201).json({ success: true });
}
