import { CalendarPlus, Clapperboard, FolderKanban, History } from "lucide-react";

import { DetailsCard } from "@/components/shared/DetailsCard";
import { formatClientDate } from "@/utils/clients/clientAccountUtils";

// How much a team member works on now, and since when they are on the team
export function TeamMemberDetailsCard({ member, projectCount, planCount }) {
  return (
    <DetailsCard
      details={[
        { label: "Projects now", value: projectCount, icon: FolderKanban },
        { label: "Production plans now", value: planCount, icon: Clapperboard },
        { label: "Added", value: formatClientDate(member.created_at), icon: CalendarPlus },
        { label: "Last changed", value: formatClientDate(member.updated_at), icon: History },
      ]}
    />
  );
}
