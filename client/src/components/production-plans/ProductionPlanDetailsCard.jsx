import { Camera, LayoutGrid, UserRound, UserRoundCheck } from "lucide-react";

import { DetailsCard } from "@/components/shared/DetailsCard";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanFormUtils";
import { daysAwayText, formatShootDay } from "@/utils/production-plans/shootDay";

// The details of a production plan, for the team, the client and a guest: the shoot, how much is planned and who is on
// it, then its description
export function ProductionPlanDetailsCard({ plan }) {
  return (
    <DetailsCard
      details={[
        {
          label: "Shoot",
          value: plan.shoot_date ? formatShootDay(plan.shoot_date) : "—",
          hint: plan.shoot_date ? daysAwayText(plan.shoot_date) : null,
          icon: Camera,
        },
        { label: "Planned", value: formatPlanDeliverables(plan) || "—", icon: LayoutGrid },
        { label: "Manager", value: plan.manager?.member_name ?? "—", icon: UserRound },
        { label: "Shoot incharge", value: plan.shoot_incharge?.member_name ?? "—", icon: UserRoundCheck },
      ]}
      text={plan.plan_description}
    />
  );
}
