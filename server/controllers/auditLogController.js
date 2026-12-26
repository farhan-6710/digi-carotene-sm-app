import { isId } from "../lib/checkId";
import { isDate } from "../lib/dates";
import { can } from "../lib/permissions";
import { getTeamMember } from "../lib/signedInUser";

const COLUMNS = `id, entity_type, entity_id, field, old_value, new_value, actor_id, created_at,
  actor:dc_team_members!actor_id ( id, member_name )`;
const PAGE_SIZE = 25;

// Keep only the rows that match the filters of the address. The days are days in India
function filterRows(query, { actor, entity, action, from, to }) {
  if (actor) query.eq("actor_id", actor);
  if (entity) query.eq("entity_type", entity);
  if (action) query.eq("field", action);
  if (from) query.gte("created_at", `${from}T00:00:00+05:30`);
  if (to) query.lte("created_at", `${to}T23:59:59.999+05:30`);
  return query;
}

// The names of the leads or clients in these rows: a list of [id, name]
async function getNames(supabase, rows, { type, table, column }) {
  const ids = rows.filter((row) => row.entity_type === type && row.entity_id).map((row) => row.entity_id);
  if (!ids.length) return [];

  const { data } = await supabase.from(table).select(`id, ${column}`).in("id", [...new Set(ids)]).throwOnError();
  return data.map((record) => [record.id, record[column]]);
}

// Get one page of who changed what, newest first, for who has that permission.
// Filters: ?actor=, ?entity=, ?action=, ?from= and ?to=. The first page is ?page=0
export async function getAuditLog(req, res) {
  const { actor, from, to } = req.query;
  if (actor && !isId(actor)) return res.status(400).json({ error: "Pick a user from the list." });
  if ((from && !isDate(from)) || (to && !isDate(to))) return res.status(400).json({ error: "Pick a valid date." });

  const member = await getTeamMember(res.locals);
  if (!can(member, "auditLog.read")) {
    return res.status(403).json({ error: "You don't have permission to open the audit log." });
  }

  // Count first: Supabase answers a page past the end with an error, so show the last page instead.
  // It asks for one row too, because a count without rows would hide why a filter was refused
  const { supabase } = res.locals;
  const { count } = await filterRows(
    supabase.from("dc_audit_log").select("id", { count: "exact" }),
    req.query,
  )
    .limit(1)
    .throwOnError();
  const page_count = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const askedPage = Math.max(0, Math.floor(Number(req.query.page)) || 0);
  const page = Math.min(askedPage, page_count - 1);

  const { data: rows } = await filterRows(supabase.from("dc_audit_log").select(COLUMNS), req.query)
    .order("created_at", { ascending: false })
    .order("id")
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)
    .throwOnError();

  // Add the name of the lead or client. A record that is gone has none
  const [leadNames, clientNames] = await Promise.all([
    getNames(supabase, rows, { type: "lead", table: "dc_leads", column: "name" }),
    getNames(supabase, rows, { type: "client", table: "dc_clients", column: "client_name" }),
  ]);
  const names = new Map([...leadNames, ...clientNames]);
  res.json({
    rows: rows.map((row) => ({ ...row, entity_name: names.get(row.entity_id) ?? null })),
    total: count,
    page,
    page_count,
  });
}
