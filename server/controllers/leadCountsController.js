import { dateInIndia } from "../lib/indiaTime";
import { getTeamMember, getTeamMemberId } from "../lib/signedInUser";

const INDIA_OFFSET = 5.5 * 60 * 60 * 1000;
const CLOSED_STAGES = "(won,lost,junk)";

const DAY = 24 * 60 * 60 * 1000;
const RECENT_DAYS = 7;

// This month and the one before it in India, up to the same day and time, so a month that has just begun is not
// compared with a full one
function getMonthStarts(now) {
  const [year, month] = dateInIndia().split("-").map(Number);
  const startOf = (monthIndex) => new Date(Date.UTC(year, monthIndex, 1) - INDIA_OFFSET);
  const thisMonth = startOf(month - 1);
  const lastMonth = startOf(month - 2);
  const sameMoment = new Date(Math.min(lastMonth.getTime() + (now - thisMonth), thisMonth.getTime()));
  return { thisMonth, lastMonth, sameMoment };
}

// Get the numbers of the two CRM cards on the dashboard: the leads added this month and by the same day of the month
// before, and the open leads whose next step is past due, with how many of them became late in the last 7 days.
// A sales executive counts only their own leads
export async function getLeadCounts(_req, res) {
  const member = await getTeamMember(res.locals);
  if (!member) return res.status(403).json({ error: "Only team members can see the leads." });

  // head: only the number, no rows
  const countLeads = () => {
    const query = res.locals.supabase
      .from("dc_leads")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null);
    return member.team_role === "sales_executive" ? query.eq("owner_id", member.id) : query;
  };

  const now = new Date();
  const { thisMonth, lastMonth, sameMoment } = getMonthStarts(now);
  const countOverdue = () =>
    countLeads().not("stage", "in", CLOSED_STAGES).lt("next_follow_up_at", now.toISOString());

  const [newThisMonth, newLastMonth, overdue, newlyOverdue] = await Promise.all([
    countLeads().gte("created_at", thisMonth.toISOString()).throwOnError(),
    countLeads().gte("created_at", lastMonth.toISOString()).lt("created_at", sameMoment.toISOString()).throwOnError(),
    countOverdue().throwOnError(),
    countOverdue().gte("next_follow_up_at", new Date(now - RECENT_DAYS * DAY).toISOString()).throwOnError(),
  ]);
  res.json({
    new_this_month: newThisMonth.count,
    new_last_month: newLastMonth.count,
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
