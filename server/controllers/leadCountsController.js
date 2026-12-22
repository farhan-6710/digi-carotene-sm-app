import { getTeamMember } from "../lib/getTeamMember";
import { getTeamMemberId } from "../lib/getTeamMemberId";
import { dateInIndia } from "../lib/indiaTime";

const CLOSED_STAGES = "(won,lost,junk)";

// Get the numbers of the two CRM cards on the dashboard: the leads added since midnight in India,
// and the open leads whose next step is past due. A sales executive counts only their own leads
export async function getLeadCounts(_req, res) {
  const member = await getTeamMember(res.locals);
  if (!member) return res.status(403).json({ error: "Only team members can see the leads." });

  // head: only the number, no rows
  const countLeads = () => {
    const query = res.locals.supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null);
    return member.team_role === "sales_executive" ? query.eq("owner_id", member.id) : query;
  };

  const [newToday, overdue] = await Promise.all([
    countLeads().gte("created_at", `${dateInIndia()}T00:00:00+05:30`).throwOnError(),
    countLeads()
      .not("stage", "in", CLOSED_STAGES)
      .lt("next_follow_up_at", new Date().toISOString())
      .throwOnError(),
  ]);
  res.json({ new_today: newToday.count, overdue: overdue.count });
}

// Count the signed-in member's own follow-ups that are past due, for the badge in the sidebar
export async function getOverdueFollowUpsCount(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json({ count: 0 });

  const { count } = await res.locals.supabase
    .from("lead_follow_ups")
    .select("id, lead:leads!inner(id)", { count: "exact", head: true })
    .eq("owner_id", teamMemberId)
    .eq("status", "pending")
    .lt("due_at", new Date().toISOString())
    .is("lead.deleted_at", null)
    .throwOnError();
  res.json({ count });
}
