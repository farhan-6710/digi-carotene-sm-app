import { getAllRows } from "../lib/getAllRows";

const LEAD_COLUMNS = `id, name, company, email, phone, phone_e164, website, address, industry, city,
  source, source_detail, source_url, campaign, tags, stage, stage_changed_at, owner_id, next_follow_up_at,
  lost_reason, lost_note, service_interest, expected_value_monthly, deal_type, converted_client_id, created_at,
  owner:team_members!owner_id ( id, member_name ), converted_client:clients!converted_client_id ( id, client_name )`;

const AUDIT_COLUMNS = `id, entity_type, entity_id, field, old_value, new_value, actor_id, created_at,
  actor:team_members!actor_id ( id, member_name )`;
const AUDIT_LIMIT = 500;

// Everything of one kind that belongs to a lead
const getLeadRows = (supabase, leadId, { table, columns, order, ascending = false }) =>
  getAllRows(supabase.from(table).select(columns).eq("lead_id", leadId).order(order, { ascending }).order("id"));

// Get one lead with everything on its page: { lead, notes, attachments, follow_ups, tasks, meetings, calls,
// stage_history, audit }. Only admins get a deleted lead
export async function getLead(req, res) {
  const { supabase } = res.locals;
  const { id } = req.params;
  const { data: lead } = await supabase.from("leads").select(LEAD_COLUMNS).eq("id", id).maybeSingle().throwOnError();
  if (!lead) return res.status(404).json({ error: "Lead not found." });

  const [notes, attachments, follow_ups, tasks, meetings, calls, stage_history, audit] = await Promise.all([
    getLeadRows(supabase, id, {
      table: "lead_notes",
      columns: "id, body, author_id, created_at",
      order: "created_at",
    }),
    getLeadRows(supabase, id, {
      table: "lead_attachments",
      columns: "id, url, label, created_at",
      order: "created_at",
    }),
    getLeadRows(supabase, id, {
      table: "lead_follow_ups",
      columns: "id, follow_up_date, follow_up_time, status, note, due_at, outcome, owner_id",
      order: "due_at",
      ascending: true,
    }),
    getLeadRows(supabase, id, {
      table: "lead_tasks",
      columns: "id, title, description, priority, status, eta_date, eta_time, outcome, created_by",
      order: "created_at",
    }),
    getLeadRows(supabase, id, {
      table: "lead_meetings",
      columns: "id, title, description, status, from_date, from_time, venue, meeting_link, outcome, created_by",
      order: "from_date",
      ascending: true,
    }),
    getLeadRows(supabase, id, {
      table: "lead_calls",
      columns: "id, title, description, status, start_date, start_time, duration_minutes, outcome, created_by",
      order: "start_date",
      ascending: true,
    }),
    getLeadRows(supabase, id, {
      table: "lead_stage_history",
      columns: "id, from_stage, to_stage, changed_by, changed_at, note",
      order: "changed_at",
    }),
    getLeadAudit(supabase, id),
  ]);
  res.json({ lead, notes, attachments, follow_ups, tasks, meetings, calls, stage_history, audit });
}

// The newest changes to a lead: who changed what
async function getLeadAudit(supabase, leadId) {
  const { data } = await supabase
    .from("audit_log")
    .select(AUDIT_COLUMNS)
    .eq("entity_type", "lead")
    .eq("entity_id", leadId)
    .order("created_at", { ascending: false })
    .limit(AUDIT_LIMIT)
    .throwOnError();
  return data;
}

// Get the stages and notes of a lead, newest first, for the page of the client it became: { stages, notes }.
// Someone who may open the client but not the lead gets empty lists
export async function getLeadHistory(req, res) {
  const { supabase } = res.locals;
  const { id } = req.params;
  const [stages, notes] = await Promise.all([
    getLeadRows(supabase, id, {
      table: "lead_stage_history",
      columns: "id, to_stage, changed_at, changer:team_members!changed_by ( id, member_name )",
      order: "changed_at",
    }),
    getLeadRows(supabase, id, {
      table: "lead_notes",
      columns: "id, body, created_at, author:team_members!author_id ( id, member_name )",
      order: "created_at",
    }),
  ]);
  res.json({ stages, notes });
}
