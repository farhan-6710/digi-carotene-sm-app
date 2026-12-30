import { isId } from "../lib/checkId";
import { isDate } from "../lib/dates";
import { getAllRows } from "../lib/getAllRows";
import { dateInIndia } from "../lib/indiaTime";
import { findFollowUpProblem } from "../lib/leads/leadColumns";
import { saveNextFollowUp, toFollowUpColumns } from "../lib/leads/saveNextFollowUp";
import { getScope } from "../lib/permissions";
import { getTeamMember } from "../lib/signedInUser";

const NOT_FOUND = { error: "This follow-up was not found, or you can't change it." };

// The open follow-ups that are due until the end of this day in India. With `isPicked`, only those of the day itself
function getOpenFollowUps(supabase, { ownerId, day, isPicked }) {
  const query = supabase
    .from("dc_lead_follow_ups")
    .select(
      "id, lead_id, follow_up_date, follow_up_time, note, due_at, owner_id, lead:dc_leads!inner ( name, phone_e164, stage, owner_id )",
    )
    .is("lead.deleted_at", null)
    .eq("status", "pending")
    .lte("due_at", `${day}T23:59:59.999+05:30`);
  if (isPicked) query.gte("due_at", `${day}T00:00:00+05:30`);
  if (ownerId) query.eq("owner_id", ownerId);
  return getAllRows(query.order("due_at").order("id"));
}

// The new leads that nobody has called or met yet, oldest first
function getNewLeads(supabase, ownerId) {
  const query = supabase
    .from("dc_leads")
    .select("id, name, phone_e164, stage, owner_id")
    .eq("stage", "new")
    .is("first_contacted_at", null)
    .is("deleted_at", null);
  if (ownerId) query.eq("owner_id", ownerId);
  return getAllRows(query.order("created_at").order("id"));
}

// The open meetings of this day, which the member has or attends
function getMeetings(supabase, { ownerId, day }) {
  const query = supabase
    .from("dc_lead_meetings")
    .select("id, lead_id, title, description, from_time, owner_id, lead:dc_leads!inner ( name, phone_e164, stage, owner_id )")
    .is("lead.deleted_at", null)
    .eq("from_date", day)
    .neq("status", "completed");
  if (ownerId) query.or(`owner_id.eq.${ownerId},attendee_ids.cs.{${ownerId}}`);
  return getAllRows(query.order("created_at").order("id"));
}

// Get the work of one day, for the Follow-ups page: { overdue, due_today, new_leads, meetings }.
// ?owner_id= gives the work of one member, and without it that of everyone. Who may read only their own leads
// gets only their own work.
// ?date= gives only what falls on that day. Without it the day is today, with everything overdue and the new leads
export async function getFollowUps(req, res) {
  const { owner_id, date } = req.query;
  if (owner_id && !isId(owner_id)) return res.status(400).json({ error: "Pick a team member from the list." });
  if (date && !isDate(date)) return res.status(400).json({ error: "Pick a valid date." });

  const member = await getTeamMember(res.locals);
  const scope = getScope(member, "leads.read");
  if (!scope) return res.status(403).json({ error: "You don't have permission to see the leads." });

  const { supabase } = res.locals;
  const ownerId = scope === "own" ? member.id : owner_id;
  const day = date || dateInIndia();
  const [followUps, new_leads, meetings] = await Promise.all([
    getOpenFollowUps(supabase, { ownerId, day, isPicked: Boolean(date) }),
    date ? [] : getNewLeads(supabase, ownerId),
    getMeetings(supabase, { ownerId, day }),
  ]);

  // On a picked day nothing is called overdue
  const now = new Date();
  const isOverdue = (followUp) => !date && new Date(followUp.due_at) < now;
  res.json({
    overdue: followUps.filter(isOverdue),
    due_today: followUps.filter((followUp) => !isOverdue(followUp)),
    new_leads,
    meetings,
  });
}

// Set the next follow-up of a lead: { date, time, note }
export async function updateNextFollowUp(req, res) {
  const problem = findFollowUpProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const isSaved = await saveNextFollowUp(res.locals.supabase, req.params.id, req.body);
  if (!isSaved) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Move one follow-up to another day and time: { date, time, note }
export async function rescheduleFollowUp(req, res) {
  const problem = findFollowUpProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { data } = await res.locals.supabase
    .from("dc_lead_follow_ups")
    .update(toFollowUpColumns(req.body))
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}
