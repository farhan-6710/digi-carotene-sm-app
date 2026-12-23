import { Building2, CalendarClock, UserPlus, Users } from "lucide-react";

import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";

// A number as text. What did not load is undefined: its card shows "—", never 0
const countText = (count) => String(count ?? "—");

// The number cards of the Dashboard: { people, leads }
export function buildDashboardNumbers({ clients, teamMembers, leadCounts }) {
  return {
    people: [
      {
        id: "team-members",
        icon: Users,
        label: "Team members",
        value: countText(teamMembers?.length),
        description: "On the team now",
        href: TEAM_PATH,
      },
      {
        id: "clients",
        icon: Building2,
        label: "Active clients",
        value: countText(clients?.filter((client) => client.is_active).length),
        description: "Marked active",
        href: CLIENTS_PATH,
      },
    ],
    leads: [
      {
        id: "new-leads-today",
        icon: UserPlus,
        label: "New leads",
        value: countText(leadCounts?.new_today),
        description: "Added today",
        href: FOLLOW_UPS_PATH,
      },
      {
        id: "late-follow-ups",
        icon: CalendarClock,
        label: "Late follow-ups",
        value: countText(leadCounts?.overdue),
        description: "Open leads with a late step",
        href: FOLLOW_UPS_PATH,
      },
    ],
  };
}
