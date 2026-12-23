import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";
import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { isPostLate } from "@/utils/dashboard/isPostLate";
import { formatPeriod, getPeriodRange } from "@/utils/shared/periodUtils";

// A number as text. What did not load is undefined: its card shows "—", never 0
const countText = (count) => String(count ?? "—");

// The number cards of the Dashboard: { people, posts, leads }. The posts are those planned in the chosen period
export function buildDashboardNumbers({ clients, teamMembers, posts, leadCounts, period }) {
  const range = getPeriodRange(period);
  const postsInPeriod = posts && range ? filterPostsByDateRange(posts, range) : posts;
  const isAll = period.mode === "all";
  const periodText = formatPeriod(period).toLowerCase();

  return {
    people: [
      {
        id: "team-members",
        label: "Team members",
        value: countText(teamMembers?.length),
        description: "On the team now",
        href: TEAM_PATH,
      },
      {
        id: "clients",
        label: "Active clients",
        value: countText(clients?.filter((client) => client.is_active).length),
        description: "Marked active",
        href: CLIENTS_PATH,
      },
    ],
    posts: [
      {
        id: "total-posts",
        label: isAll ? "All posts" : "Posts",
        value: countText(postsInPeriod?.length),
        description: isAll ? "Planned at any time" : `Planned for ${periodText}`,
        href: POSTS_PATH,
      },
      {
        id: "late-posts",
        label: "Late posts",
        value: countText(postsInPeriod?.filter((post) => isPostLate(post)).length),
        description: isAll ? "Still not posted" : `Of ${periodText}, not posted`,
        href: POSTS_PATH,
      },
    ],
    leads: [
      {
        id: "new-leads-today",
        label: "New leads",
        value: countText(leadCounts?.new_today),
        description: "Added today",
        href: FOLLOW_UPS_PATH,
      },
      {
        id: "late-follow-ups",
        label: "Late follow-ups",
        value: countText(leadCounts?.overdue),
        description: "Open leads with a late step",
        href: FOLLOW_UPS_PATH,
      },
    ],
  };
}
