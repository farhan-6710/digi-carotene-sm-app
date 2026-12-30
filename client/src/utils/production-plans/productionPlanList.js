import { getWaitingPlans } from "@/utils/dashboard/waitingPlans";
import { isOpenContent } from "@/utils/production-plans/planContentStatus";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The next shoot first, then the past ones, the newest first
export function sortPlansByShoot(plans, now = new Date()) {
  const today = serializeUrlDate(now);
  const isComing = (plan) => (plan.shoot_date ?? "") >= today;
  const byDate = (a, b) => (a.shoot_date ?? "").localeCompare(b.shoot_date ?? "");
  return [
    ...plans.filter(isComing).toSorted(byDate),
    ...plans.filter((plan) => !isComing(plan)).toSorted((a, b) => byDate(b, a)),
  ];
}

// The plans for each choice above the list. "approve" and "rejected" are the plans that the Dashboard counts: it looks only at
// the open contents
export function groupPlans(plans, person) {
  const withOpenContents = plans.map((plan) => ({ ...plan, contents: plan.contents.filter(isOpenContent) }));
  const waiting = getWaitingPlans(withOpenContents, person);
  const pick = (rows) => plans.filter((plan) => rows.some((row) => row.id === plan.id));
  return { all: plans, approve: pick(waiting.approve), rejected: pick(waiting.rejected) };
}
