import { isExactTime } from "../lib/dates";
import { CLOSED_STAGES } from "../lib/leads/leadStages";
import { getScope } from "../lib/permissions";
import { getTeamMember, getTeamMemberId } from "../lib/signedInUser";

// Get the numbers of the two CRM cards on the dashboard: the leads added in a period and in the days before it, and the
// open leads whose next step is past due now, with how many of them became late in the period.
// ?from=, ?to=, ?before_from= and ?before_to= are exact times, because a period starts in the time zone of the browser.
// Who may read only their own leads counts only those
export async function getLeadCounts(req, res) {
  const { from, to, before_from, before_to } = req.query;
  if ([from, to, before_from, before_to].some((time) => time !== undefined && !isExactTime(time))) {
    return res.status(400).json({ error: "Pick a valid period." });
  }

  const member = await getTeamMember(res.locals);
  const scope = getScope(member, "leads.read");
  if (!scope) return res.status(403).json({ error: "You don't have permission to see the leads." });

  // head: only the number, no rows
  const countLeads = () => {
    const query = res.locals.supabase
      .from("dc_leads")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null);
    return scope === "own" ? query.eq("owner_id", member.id) : query;
  };

  const countAdded = (start, end) => {
    const query = countLeads();
    if (start) query.gte("created_at", start);
    if (end) query.lte("created_at", end);
    return query.throwOnError();
  };
  const now = new Date().toISOString();
  const countOverdue = () => countLeads().not("stage", "in", `(${CLOSED_STAGES.join()})`).lt("next_follow_up_at", now);
  const countNewlyOverdue = () => {
    const query = countOverdue();
    if (from) query.gte("next_follow_up_at", from);
    if (to) query.lte("next_follow_up_at", to);
    return query.throwOnError();
  };

  const [newLeads, newLeadsBefore, overdue, newlyOverdue] = await Promise.all([
    countAdded(from, to),
    countAdded(before_from, before_to),
    countOverdue().throwOnError(),
    countNewlyOverdue(),
  ]);
  res.json({
    new_leads: newLeads.count,
    new_leads_before: newLeadsBefore.count,
    overdue: overdue.count,
    newly_overdue: newlyOverdue.count,
  });
}

// Count the signed-in member's own follow-ups that are past due, for the badge in the sidebar
export async function getOverdueFollowUpsCount(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json({ count: 0 });

  const { count } = await res.locals.supabase
    .from("dc_lead_follow_ups")
    .select("id, lead:dc_leads!inner(id)", { count: "exact", head: true })
    .eq("owner_id", teamMemberId)
    .eq("status", "pending")
    .lt("due_at", new Date().toISOString())
    .is("lead.deleted_at", null)
    .throwOnError();
  res.json({ count });
}
