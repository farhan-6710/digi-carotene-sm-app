import { Link } from "react-router";

import { PagedList } from "@/components/shared/PagedList";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { DASHBOARD_PAGE_SIZE, NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { daysFromToday, dayText } from "@/utils/dashboard/dayText";
import { isReadyToShoot } from "@/utils/dashboard/waitingPlans";

// "3 of 5 contents ready to shoot"
function getReadyText({ contents }) {
  if (!contents.length) return "No open contents";
  return `${contents.filter(isReadyToShoot).length} of ${contents.length} contents ready to shoot`;
}

// The plans whose shoot is today or in the next days, with how much of the content is approved.
// Not on the page when there are none
export function NextShoots({ plans }) {
  const next = plans.filter((plan) => {
    const days = daysFromToday(plan.shoot_date);
    return days >= 0 && days <= NEXT_SHOOTS_DAYS;
  });
  if (!next.length) return null;

  return (
    <section aria-labelledby="next-shoots" className="overflow-hidden rounded-xl border bg-card">
      <h2 id="next-shoots" className="border-b px-4 py-3.5 section-title sm:px-5">
        Next shoots
      </h2>
      <PagedList
        rows={next}
        pageSize={DASHBOARD_PAGE_SIZE}
        renderRow={(plan) => (
          <li key={plan.id} className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-3 px-4 py-3 sm:px-5">
            <p className="font-semibold first-letter:uppercase">{dayText(plan.shoot_date)}</p>
            <div className="min-w-0">
              <Link to={buildProductionPlanDetailPath(plan.id)} className="font-semibold hover:underline">
                {plan.plan_name}
              </Link>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {plan.client_name} · {getReadyText(plan)}
              </p>
            </div>
          </li>
        )}
      />
    </section>
  );
}
