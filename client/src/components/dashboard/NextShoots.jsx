import { useQuery } from "@tanstack/react-query";
import { Camera } from "lucide-react";
import { Link } from "react-router";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { Progress } from "@/components/ui/progress";
import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchTodaysPlans } from "@/services/dashboard/dashboardService";
import { dayText } from "@/utils/dashboard/dayText";
import { getNextShoots } from "@/utils/dashboard/nextShoots";
import { isReadyToShoot } from "@/utils/dashboard/waitingPlans";

// One shoot, as a row of "Needs attention": the plan, the day, and how much of its content is approved
function renderShoot(plan) {
  const ready = plan.contents.filter(isReadyToShoot).length;

  return (
    <li key={plan.id} className="flex items-center gap-3 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-primary">
        <Camera className="size-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 wrap-anywhere">
        <p className="font-semibold text-pretty">
          <Link to={buildProductionPlanDetailPath(plan.id)} className="hover:underline">
            {plan.plan_name}
          </Link>
        </p>
        <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
          <p className="shrink-0 first-letter:uppercase">{dayText(plan.shoot_date)}</p>
          {plan.contents.length > 0 ? (
            <>
              <Progress value={(ready / plan.contents.length) * 100} className="h-1.5 max-w-24" aria-hidden="true" />
              <span className="shrink-0">
                {ready} of {plan.contents.length} approved
              </span>
            </>
          ) : (
            <p>Nothing left to shoot</p>
          )}
        </div>
      </div>
    </li>
  );
}

// The shoots of the next days, and if their content is ready
export function NextShoots() {
  const canOpenShoots = usePermission().can("shoots.read");

  // Fetch the production plans, the same ones as for "Needs attention"
  const plans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans });

  return (
    <DashboardCard
      icon={Camera}
      title="Next shoots"
      link={canOpenShoots ? <DashboardCardLink to={SHOOTS_PATH}>All shoots</DashboardCardLink> : null}
      parts={[{ name: "production plans", query: plans }]}
      rows={getNextShoots(plans.data ?? [])}
      renderRow={renderShoot}
      emptyPicture="no-shoots"
      empty={`No shoot in the next ${NEXT_SHOOTS_DAYS} days.`}
    />
  );
}
