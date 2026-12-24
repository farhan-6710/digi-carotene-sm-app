import { CalendarPlus, History } from "lucide-react";

import { DetailsCard } from "@/components/shared/DetailsCard";
import { formatClientDate } from "@/utils/clients/clientAccountUtils";

// Since when a team member is on the team, and when their details last changed
export function TeamMemberDetailsCard({ member }) {
  return (
    <DetailsCard
      details={[
        { label: "Added", value: formatClientDate(member.created_at), icon: CalendarPlus },
        { label: "Last changed", value: formatClientDate(member.updated_at), icon: History },
      ]}
    />
  );
}
