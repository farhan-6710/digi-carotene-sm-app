import { cleanText } from "../lib/cleanText";
import { sendInBackground } from "../lib/emails/emailTeam";
import { getAllRows } from "../lib/getAllRows";
import { emailCancelledMeeting } from "../lib/emails/meetingEmails";

// The table of each kind of activity, and the status that means done
const KINDS = {
  call: { table: "dc_lead_calls", done: "completed" },
  meeting: { table: "dc_lead_meetings", done: "completed" },
  task: { table: "dc_lead_tasks", done: "completed" },
  follow_up: { table: "dc_lead_follow_ups", done: "done" },
};

const NOT_FOUND = { error: "This entry was not found, or you can't change it." };

// For router.param("kind", checkKind): the kind in the address must be one of these
export function checkKind(_req, res, next, kind) {
  if (!Object.hasOwn(KINDS, kind)) return res.status(404).json({ error: "This address does not exist." });
  next();
}

// Get the tasks, meetings and calls of every lead the user may see, for the last tab of Follow-ups
export async function getLeadActivities(_req, res) {
  const { supabase } = res.locals;
  const [tasks, meetings, calls] = await Promise.all([
    getAllRows(
      supabase
        .from("dc_lead_tasks")
        .select("id, lead_id, title, status, priority, eta_date, eta_time, lead:dc_leads!lead_id ( name )")
        .order("created_at", { ascending: false })
        .order("id"),
    ),
    getAllRows(
      supabase
        .from("dc_lead_meetings")
        .select("id, lead_id, title, status, venue, from_date, from_time, lead:dc_leads!lead_id ( name )")
        .order("from_date")
        .order("id"),
    ),
    getAllRows(
      supabase
        .from("dc_lead_calls")
        .select("id, lead_id, title, status, duration_minutes, start_date, start_time, lead:dc_leads!lead_id ( name )")
        .order("start_date")
        .order("id"),
    ),
  ]);
  res.json({ tasks, meetings, calls });
}

// Get every meeting with a lead that is not deleted, for the Meetings page
export async function getLeadMeetings(_req, res) {
  const query = res.locals.supabase
    .from("dc_lead_meetings")
    .select(
      `id, lead_id, title, description, status, from_date, from_time, to_date, to_time, venue, meeting_link, owner_id,
      attendee_ids, lead:dc_leads!inner ( name, stage, owner_id )`,
    )
    .is("lead.deleted_at", null)
    .order("from_date", { ascending: false })
    .order("id");
  res.json(await getAllRows(query));
}

// Mark an activity as done: { status: "completed" }. A meeting can come with its result, { result }, which is its
// description in the database. Sent again for a meeting that is done, it changes the result
export async function updateLeadActivityStatus(req, res) {
  const { table, done } = KINDS[req.params.kind];
  const { result } = req.body;
  if (req.body.status !== "completed") return res.status(400).json({ error: "Pick a status from the list." });
  if (result !== undefined && typeof result !== "string") return res.status(400).json({ error: "Write the result as text." });

  const hasResult = req.params.kind === "meeting" && result !== undefined;
  const columns = hasResult ? { status: done, description: cleanText(result) } : { status: done };
  const { data } = await res.locals.supabase
    .from(table)
    .update(columns)
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Delete an activity. The attendees of a meeting that is still to come get an email
export async function deleteLeadActivity(req, res) {
  const { supabase } = res.locals;
  const isMeeting = req.params.kind === "meeting";
  const { data } = await supabase
    .from(KINDS[req.params.kind].table)
    .delete()
    .eq("id", req.params.id)
    .select(isMeeting ? "title, status, from_date, from_time, to_date, to_time, attendee_ids" : "id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  if (isMeeting) sendInBackground(() => emailCancelledMeeting(supabase, data[0]));
  res.json({ success: true });
}
