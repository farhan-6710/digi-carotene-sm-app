import { getOwnWaitingApprovals } from "@/utils/production-plans/planContentStatus";
import { CLIENT_PLAN_ACCESS } from "@/utils/production-plans/productionPlanAccess";

// How many contents of a plan wait for the approval of the client
export const countToApprove = (plan) =>
  plan.contents.filter((content) => getOwnWaitingApprovals(content, CLIENT_PLAN_ACCESS).length > 0).length;

// The plans for each choice above the list
export const groupClientPlans = (plans) => ({
  all: plans,
  approve: plans.filter((plan) => countToApprove(plan) > 0),
});
