import { Users, UserRound, Layers, ClockAlert } from "lucide-react";

import { TEAM_MANAGEMENT_PATH } from "@/features/team-management/constants/routes";
import type { StatCardItem } from "@/shared/types/statsCards";

type TeamStatCounts = {
  /** Current active clients (not date-scoped). */
  clientsCount: number | null;
  /** Current team roster size (not date-scoped). */
  teamMembersCount: number | null;
  /** Posts in the selected period (or all-time when filter is All). */
  totalPostsCount: number | null;
  /** Past-due, still unpublished posts in the selected period (or all-time). */
  duePostsCount: number | null;
  periodLabel: string;
};

export function buildTeamStatCards({
  clientsCount,
  teamMembersCount,
  totalPostsCount,
  duePostsCount,
  periodLabel,
}: TeamStatCounts): StatCardItem[] {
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
