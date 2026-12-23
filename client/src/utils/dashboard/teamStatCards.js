import { CLIENTS_MANAGEMENT_PATH } from "@/constants/routes/clientsRoutes";
import { POSTS_MANAGEMENT_PATH } from "@/constants/routes/postsRoutes";
import { TEAM_MANAGEMENT_PATH } from "@/constants/routes/teamMembersRoutes";
import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { isPostOverdue } from "@/utils/dashboard/todaysPosts";
import { formatPeriod, getPeriodRange } from "@/utils/shared/periodUtils";

// The number of rows as text. A list that did not load is undefined: its card shows "—", never 0
const countText = (rows) => (rows ? String(rows.length) : "—");

// The number cards of the team dashboard. The posts are those planned in the chosen period
export function buildTeamStatCards({ clients, teamMembers, posts, period }) {
  const range = getPeriodRange(period);
  const postsInPeriod = posts && range ? filterPostsByDateRange(posts, range) : posts;
  const isAll = period.mode === "all";
  const periodText = formatPeriod(period).toLowerCase();

  return [
    {
      id: "team-members",
      label: "Team Members",
      value: countText(teamMembers),
      description: "People currently on the team",
      href: TEAM_MANAGEMENT_PATH,
    },
    {
      id: "clients",
      label: "Active Clients",
      value: countText(clients?.filter((client) => client.is_active)),
      description: "Brands currently marked active",
      href: CLIENTS_MANAGEMENT_PATH,
    },
    {
      id: "total-posts",
      label: isAll ? "Total Posts" : "Posts",
      value: countText(postsInPeriod),
      description: isAll ? "All content pieces" : `Content pieces in ${periodText}`,
      href: POSTS_MANAGEMENT_PATH,
    },
    {
      id: "due-posts",
      label: "Due Posts",
      value: countText(postsInPeriod?.filter((post) => isPostOverdue(post))),
      description: isAll ? "Past due and still unpublished" : `Past due in ${periodText}, still unpublished`,
      href: POSTS_MANAGEMENT_PATH,
    },
  ];
}
