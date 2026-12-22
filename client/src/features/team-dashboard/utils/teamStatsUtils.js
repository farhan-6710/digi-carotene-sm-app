import { Users, UserRound, Layers, ClockAlert } from "lucide-react";

import { TEAM_MANAGEMENT_PATH } from "@/features/team-management/constants/routes";

export function buildTeamStatCards({
  clientsCount,
  teamMembersCount,
  totalPostsCount,
  duePostsCount,
  periodLabel,
}) {
  const isAll = periodLabel === "All";
  const period = periodLabel.toLowerCase();

  return [
    {
      id: "team-members",
      label: "Team Members",
      value: String(teamMembersCount ?? 0),
      description: "People currently on the team",
      icon: UserRound,
      href: TEAM_MANAGEMENT_PATH,
    },
    {
      id: "clients",
      label: "Active Clients",
      value: String(clientsCount ?? 0),
      description: "Brands currently marked active",
      icon: Users,
      href: "/team-portal/clients-management",
    },
    {
      id: "total-posts",
      label: isAll ? "Total Posts" : "Posts",
      value: String(totalPostsCount ?? 0),
      description: isAll
        ? "All content pieces"
        : `Content pieces in ${period}`,
      icon: Layers,
      href: "/team-portal/posts-management",
    },
    {
      id: "due-posts",
      label: "Due Posts",
      value: String(duePostsCount ?? 0),
      description: isAll
        ? "Past due and still unpublished"
        : `Past due in ${period}, still unpublished`,
      icon: ClockAlert,
      href: "/team-portal/posts-management",
    },
  ];
}
