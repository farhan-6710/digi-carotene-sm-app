import { buildProductionPlanDetailPath, PLANS_TO_APPROVE_PATH, REJECTED_PLANS_PATH } from "@/constants/routes/productionPlansRoutes";
import { URGENT_SHOOT_DAYS } from "@/constants/dashboard/dashboard";
import { daysFromToday, dayText } from "@/utils/shared/dayText";
import { groupRows } from "@/utils/dashboard/groupRows";

const APPROVALS = ["manager_approval", "shoot_incharge_approval", "client_approval"];
const contentText = (count, words = "") => `${count} ${words}${count === 1 ? "content" : "contents"}`;

// True when all three have approved, so it can be shot
export const isReadyToShoot = (content) => APPROVALS.every((name) => content[name] === "approved");

// The contents whose approval waits for this person: the manager approval for who may give it,
// the other one for the shoot incharge of the plan
const getToApprove = (plan, { memberId, isApprover }) =>
  plan.contents.filter(
    (content) =>
      (isApprover && content.manager_approval === "pending") ||
      (plan.shoot_incharge_id === memberId && content.shoot_incharge_approval === "pending"),
  );

const isRejected = (content) => APPROVALS.some((name) => content[name] === "rejected");

const byShootDate = (a, b) => (a.shoot_date ?? "").localeCompare(b.shoot_date ?? "");

// The plans that wait for this person, the first shoot first: with contents to approve, and with rejected contents
// for those who write them and do not approve. person: from usePlanPerson. The list of production plans shows the same ones
export function getWaitingPlans(plans, person) {
  const changesRejected = person.canEditContents && !person.isApprover;
  return {
    approve: plans.filter((plan) => getToApprove(plan, person).length > 0).toSorted(byShootDate),
    rejected: changesRejected ? plans.filter((plan) => plan.contents.some(isRejected)).toSorted(byShootDate) : [],
  };
}

const toRow = (plan, now) => ({
  id: plan.id,
  kind: "plan",
  detail: `${plan.plan_name} · ${plan.client_name}`,
  since: `Shoot ${dayText(plan.shoot_date, now)}`,
  to: buildProductionPlanDetailPath(plan.id),
  name: plan.client_name,
  day: plan.shoot_date,
});

const APPROVE_GROUP = {
  id: "plans-to-approve", kind: "plan", title: "production plans to approve", to: PLANS_TO_APPROVE_PATH,
  action: "Open these plans", sinceWords: "First shoot",
};
const REJECTED_GROUP = {
  id: "rejected-plans", kind: "changes", title: "production plans with rejected contents", to: REJECTED_PLANS_PATH,
  action: "Open these plans", sinceWords: "First shoot",
};

// The waiting plans as rows for "Needs attention". A shoot that is close comes sooner in the list
export function getWaitingPlanRows(plans, person, now) {
  const { approve, rejected } = getWaitingPlans(plans, person);
  const isSoon = ({ day }) => {
    const daysLeft = daysFromToday(day, now);
    return daysLeft >= 0 && daysLeft <= URGENT_SHOOT_DAYS;
  };

  const approveRows = approve.map((plan) => ({
    ...toRow(plan, now),
    title: `Approve ${contentText(getToApprove(plan, person).length)}`,
    action: "Review",
  }));
  const rejectedRows = rejected.map((plan) => ({
    ...toRow(plan, now),
    id: `rejected-${plan.id}`,
    kind: "changes",
    title: `Change ${contentText(plan.contents.filter(isRejected).length, "rejected ")}`,
    action: "Open plan",
  }));

  const grouped = groupRows(approveRows, APPROVE_GROUP, now);
  const groupedRejected = groupRows(rejectedRows, REJECTED_GROUP, now);
  if (grouped === approveRows) {
    return { soon: approveRows.filter(isSoon), later: approveRows.filter((row) => !isSoon(row)), rejected: groupedRejected };
  }

  // As one row, all of them stand where the most urgent plan would
  if (approveRows.some(isSoon)) return { soon: grouped, later: [], rejected: groupedRejected };
  return { soon: [], later: grouped, rejected: groupedRejected };
}
