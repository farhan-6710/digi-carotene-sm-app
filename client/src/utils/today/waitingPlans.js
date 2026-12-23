import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { URGENT_SHOOT_DAYS } from "@/constants/today/today";
import { daysFromToday, dayText } from "@/utils/today/dayText";

const APPROVALS = ["manager_approval", "shoot_incharge_approval", "client_approval"];
const contentText = (count, words = "") => `${count} ${words}${count === 1 ? "content" : "contents"}`;

// True when all three have approved, so it can be shot
export const isReadyToShoot = (content) => APPROVALS.every((name) => content[name] === "approved");

// The contents whose approval waits for this person: the manager approval for admins and managers,
// the other one for the shoot incharge of the plan
const getToApprove = (plan, { memberId, isApprover }) =>
  plan.contents.filter(
    (content) =>
      (isApprover && content.manager_approval === "pending") ||
      (plan.shoot_incharge_id === memberId && content.shoot_incharge_approval === "pending"),
  );

const isRejected = (content) => APPROVALS.some((name) => content[name] === "rejected");

const toRow = (plan, now) => ({
  id: plan.id,
  kind: "plan",
  detail: `${plan.plan_name} · ${plan.client_name}`,
  since: `Shoot ${dayText(plan.shoot_date, now)}`,
  to: buildProductionPlanDetailPath(plan.id),
});

// The plans that wait for this person, one row each: contents to approve, soon or later,
// and rejected contents for those who write them
export function getWaitingPlans(plans, person, now) {
  const toApprove = plans
    .map((plan) => ({ plan, count: getToApprove(plan, person).length }))
    .filter(({ count }) => count > 0)
    .map(({ plan, count }) => ({
      ...toRow(plan, now),
      title: `Approve ${contentText(count)}`,
      action: "Review",
      daysLeft: daysFromToday(plan.shoot_date, now),
    }));
  const isSoon = ({ daysLeft }) => daysLeft >= 0 && daysLeft <= URGENT_SHOOT_DAYS;

  const rejected = person.isApprover ? [] : plans.filter((plan) => plan.contents.some(isRejected));
  return {
    soon: toApprove.filter(isSoon),
    later: toApprove.filter((row) => !isSoon(row)),
    rejected: rejected.map((plan) => ({
      ...toRow(plan, now),
      id: `rejected-${plan.id}`,
      kind: "changes",
      title: `Change ${contentText(plan.contents.filter(isRejected).length, "rejected ")}`,
      action: "Open plan",
    })),
  };
}
