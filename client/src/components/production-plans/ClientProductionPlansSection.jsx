import { Link } from "react-router";

import { CardLink } from "@/components/shared/CardLink";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { SectionCard } from "@/components/shared/SectionCard";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { buildProductionPlanDetailPath, PLANS_PATH } from "@/constants/routes/productionPlansRoutes";
import { usePlanPerson } from "@/hooks/production-plans/usePlanPerson";
import { usePermission } from "@/hooks/shared/usePermission";
import { getTeamPlanAccess } from "@/utils/production-plans/productionPlanAccess";
import { sortPlansByShoot } from "@/utils/production-plans/productionPlanList";
import { getPlanProgress } from "@/utils/production-plans/productionPlanProgress";
import { daysAwayText, formatShootDay } from "@/utils/production-plans/shootDay";

// The production plans of a client, on the client page of the team portal
export function ClientProductionPlansSection({ plans }) {
  const person = usePlanPerson();
  const { getScope } = usePermission();

  if (plans.length === 0) {
    return (
      <FadeIn>
        <SectionCard
          title="Production plans"
          description={getScope("productionPlans.read") === "all" ? "No plans yet." : "You have no plans for this client."}
          aside={
            <CardLink to={PLANS_PATH}>All plans</CardLink>
          }
        />
      </FadeIn>
    );
  }

  return (
    <FadeIn as="section" className="card-surface">
      <h2 className="border-b px-card py-2.5 section-title">Production plans</h2>
      <PagedList
        rows={sortPlansByShoot(plans)}
        renderRow={(plan) => (
          <li key={plan.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-card py-2.5 transition-colors hover:bg-accent/50">
            <div className="min-w-0">
              <Link
                to={buildProductionPlanDetailPath(plan.id)}
                className="font-semibold wrap-anywhere hover:text-primary hover:underline"
              >
                {plan.plan_name}
              </Link>
              <p className="text-xs text-muted-foreground">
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
