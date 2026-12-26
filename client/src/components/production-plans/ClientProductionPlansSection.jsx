import { Link } from "react-router";

import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { SectionCard } from "@/components/shared/SectionCard";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { buildProductionPlanDetailPath, PLANS_PATH } from "@/constants/routes/productionPlansRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { getTeamPlanAccess } from "@/utils/production-plans/planAccess";
import { sortPlansByShoot } from "@/utils/production-plans/planList";
import { getPlanProgress } from "@/utils/production-plans/planProgress";
import { daysAwayText, formatShootDay } from "@/utils/production-plans/shootDay";

// The production plans of a client, on the client page of the team portal
export function ClientProductionPlansSection({ plans }) {
  const { teamRole, teamMemberId } = useAuth();
  const person = { role: teamRole, memberId: teamMemberId };

  if (plans.length === 0) {
    return (
      <FadeIn>
        <SectionCard
          title="Production plans"
          description="No plans yet."
          aside={
            <DashboardCardLink to={PLANS_PATH}>All plans</DashboardCardLink>
          }
        />
      </FadeIn>
    );
  }

  return (
    <FadeIn as="section" className="raised-card">
      <h2 className="border-b px-4 py-3 section-title sm:px-5">Production plans</h2>
      <PagedList
        rows={sortPlansByShoot(plans)}
        renderRow={(plan) => (
          <li key={plan.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <Link
                to={buildProductionPlanDetailPath(plan.id)}
                className="font-semibold wrap-anywhere hover:text-primary hover:underline"
              >
                {plan.plan_name}
              </Link>
              <p className="mt-1 text-xs text-muted-foreground">
                {plan.shoot_date ? `Shoot ${formatShootDay(plan.shoot_date)}, ${daysAwayText(plan.shoot_date).toLowerCase()}` : "No shoot date"}
              </p>
            </div>
            <StatusLabel {...getPlanProgress(plan.contents, getTeamPlanAccess(person, plan))} />
          </li>
        )}
      />
    </FadeIn>
  );
}
