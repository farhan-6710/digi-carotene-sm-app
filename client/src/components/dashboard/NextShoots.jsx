import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Clapperboard } from "lucide-react";
import { Link } from "react-router";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { Progress } from "@/components/ui/progress";
import { NEXT_SHOOTS_DAYS, NEXT_SHOOTS_LIMIT } from "@/constants/dashboard/dashboard";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTodaysPlans } from "@/services/dashboard/dashboardService";
import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { isReadyToShoot } from "@/utils/dashboard/waitingPlans";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

// One shoot: the day as on a calendar, the plan, and how much of its content is approved
function renderShoot(plan) {
  const day = parseUrlDateParam(plan.shoot_date);
  const ready = plan.contents.filter(isReadyToShoot).length;

  return (
    <li key={plan.id} className="flex items-center gap-3 py-3">
      <p className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg border bg-background">
        <span className="text-xs leading-none text-muted-foreground">{format(day, "MMM")}</span>
        <span className="mt-0.5 text-base leading-none font-semibold">{format(day, "d")}</span>
      </p>
      <div className="min-w-0 flex-1">
        <Link to={buildProductionPlanDetailPath(plan.id)} className="font-semibold hover:underline">
          {plan.plan_name}
        </Link>
        {plan.contents.length > 0 ? (
          <div className="mt-1 flex items-center gap-3">
            <Progress value={(ready / plan.contents.length) * 100} className="h-1.5 max-w-24" aria-hidden="true" />
            <span className="text-xs text-muted-foreground">
              {ready} of {plan.contents.length} approved
            </span>
          </div>
        ) : (
          <p className="mt-0.5 text-xs text-muted-foreground">Nothing left to shoot</p>
        )}
      </div>
    </li>
  );
}

// The shoots of the next days, and if their content is ready
export function NextShoots() {
  // Fetch the production plans, the same ones as for "What needs you"
  const plans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans });

  return (
    <DashboardCard
      icon={Clapperboard}
      title="Next shoots"
      link={<DashboardCardLink to={SHOOTS_PATH}>All shoots</DashboardCardLink>}
      parts={[{ name: "production plans", query: plans }]}
      rows={getNextShoots(plans.data ?? [])}
      limit={NEXT_SHOOTS_LIMIT}
      renderRow={renderShoot}
      empty={`No shoot in the next ${NEXT_SHOOTS_DAYS} days.`}
    />
  );
}
