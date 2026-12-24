import { ClientNameLink } from "@/components/clients/ClientNameLink";
import { getShootText } from "@/utils/production-plans/shootDay";

// The line below the name of a production plan, for the team: its client and the day of the shoot
export function PlanTitleLine({ plan }) {
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <ClientNameLink clientId={plan.client_id} name={plan.clients?.client_name} />
      <span>{getShootText(plan)}</span>
    </span>
  );
}
