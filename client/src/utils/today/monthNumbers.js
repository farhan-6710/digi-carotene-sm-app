import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";
import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { isPostLate } from "@/utils/today/isPostLate";
import { formatPeriod, getPeriodRange } from "@/utils/shared/periodUtils";

// The number of rows as text. A list that did not load is undefined: its card shows "—", never 0
const countText = (rows) => (rows ? String(rows.length) : "—");

// The number cards of "This month" on Today. The posts are those planned in the chosen period
export function buildMonthNumbers({ clients, teamMembers, posts, period }) {
  const range = getPeriodRange(period);
  const postsInPeriod = posts && range ? filterPostsByDateRange(posts, range) : posts;
  const isAll = period.mode === "all";
  const periodText = formatPeriod(period).toLowerCase();

  return [
    {
      id: "team-members",
      label: "Team members",
      value: countText(teamMembers),
      description: "People currently on the team",
      href: TEAM_PATH,
    },
    {
      id: "clients",
      label: "Active clients",
      value: countText(clients?.filter((client) => client.is_active)),
      description: "Brands currently marked active",
      href: CLIENTS_PATH,
    },
    {
      id: "total-posts",
      label: isAll ? "All posts" : "Posts",
      value: countText(postsInPeriod),
      description: isAll ? "Planned at any time" : `Planned for ${periodText}`,
      href: POSTS_PATH,
    },
    {
      id: "due-posts",
      label: "Late posts",
      value: countText(postsInPeriod?.filter((post) => isPostLate(post))),
      description: isAll ? "Not posted at the planned time" : `Planned for ${periodText}, still not posted`,
      href: POSTS_PATH,
    },
  ];
}
