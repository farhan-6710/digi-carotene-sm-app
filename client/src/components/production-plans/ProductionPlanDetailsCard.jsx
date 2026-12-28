import { DetailsCard } from "@/components/shared/DetailsCard";
import { PersonName } from "@/components/shared/PersonName";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanFormUtils";

// The quiet facts of a production plan, for the team, the client and a guest: who is on it and how much is planned,
// then its description. The day of the shoot stands in the top card
export function ProductionPlanDetailsCard({ plan }) {
  const manager = plan.manager?.member_name;
  const incharge = plan.shoot_incharge?.member_name;
  const details = [
    { label: "Manager", value: manager ? <PersonName name={manager} /> : null },
    { label: "Shoot incharge", value: incharge ? <PersonName name={incharge} /> : null },
    { label: "Deliverables", value: formatPlanDeliverables(plan) },
  ].filter(({ value }) => value);

  return <DetailsCard details={details} text={plan.plan_description} />;
}
