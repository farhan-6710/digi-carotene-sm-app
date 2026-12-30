import { isExactTime } from "../lib/dates";
import { getAllRows } from "../lib/getAllRows";

const LEAD_COLUMNS = `id, stage, owner_id, source, created_at, first_contacted_at, next_follow_up_at,
  expected_value_monthly, deal_type, lost_reason`;

// Every lead the user may see. Row level security gives those with "own" their own and the ones without an owner
const getLeads = (supabase) =>
  getAllRows(supabase.from("dc_leads").select(LEAD_COLUMNS).is("deleted_at", null).order("id"));

// The stage changes since `from`. They have no end on purpose: a lead of the period keeps moving after it
function getStageChanges(supabase, from) {
  const query = supabase.from("dc_lead_stage_history").select("lead_id, to_stage, changed_at");
  if (from) query.gte("changed_at", from);
  return getAllRows(query.order("id"));
}

// The calls, meetings or follow-ups that were completed in the period
async function getCompleted(supabase, { kind, table, from, to }) {
  const query = supabase.from(table).select("lead_id, owner_id, completed_at").not("completed_at", "is", null);
  if (from) query.gte("completed_at", from);
  if (to) query.lte("completed_at", to);
  const rows = await getAllRows(query.order("id"));
  return rows.map(({ lead_id, owner_id, completed_at }) => ({ kind, lead_id, owner_id, at: completed_at }));
}

// The notes that were written in the period
async function getNotes(supabase, { from, to }) {
  const query = supabase.from("dc_lead_notes").select("lead_id, author_id, created_at");
  if (from) query.gte("created_at", from);
  if (to) query.lte("created_at", to);
  const rows = await getAllRows(query.order("id"));
  return rows.map(({ lead_id, author_id, created_at }) => ({ kind: "note", lead_id, owner_id: author_id, at: created_at }));
}

// Get the leads, stage changes and activities that the CRM overview counts.
// ?from= and ?to= are exact times, because the period starts and ends in the time zone of the browser
export async function getSalesOverview(req, res) {
  const { from, to } = req.query;
  if ((from && !isExactTime(from)) || (to && !isExactTime(to))) {
    return res.status(400).json({ error: "Pick a valid period." });
  }

  const { supabase } = res.locals;
  const [leads, history, calls, meetings, followUps, notes] = await Promise.all([
    getLeads(supabase),
    getStageChanges(supabase, from),
    getCompleted(supabase, { kind: "call", table: "dc_lead_calls", from, to }),
    getCompleted(supabase, { kind: "meeting", table: "dc_lead_meetings", from, to }),
    getCompleted(supabase, { kind: "follow_up", table: "dc_lead_follow_ups", from, to }),
    getNotes(supabase, { from, to }),
  ]);
  res.json({ leads, history, activities: [...calls, ...meetings, ...followUps, ...notes] });
}
