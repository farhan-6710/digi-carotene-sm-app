import { CLIENT_PLANS_TO_APPROVE_PATH, CLIENT_WAITING_TASKS_PATH } from "@/constants/client-portal/listChoices";
import { buildClientProductionPlanDetailPath } from "@/constants/routes/clientPortalRoutes";
import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalTaskRoutes";
import { countToApprove, groupClientPlans } from "@/utils/client-portal/clientPlans";
import { groupClientTasks } from "@/utils/client-portal/clientTasks";
import { dayText } from "@/utils/dashboard/dayText";
import { groupRows } from "@/utils/dashboard/groupRows";
import { sortPlansByShoot } from "@/utils/production-plans/planList";

const PLANS_GROUP = {
  id: "plans", kind: "plan", title: "plans to approve", to: CLIENT_PLANS_TO_APPROVE_PATH, action: "Open these plans",
  sinceWords: "First shoot",
};
const TASKS_GROUP = {
  id: "tasks", kind: "task", title: "tasks wait for your answer", to: CLIENT_WAITING_TASKS_PATH,
  action: "Open these tasks", sinceWords: "First due",
};

function toPlanRow(plan, now) {
  const count = countToApprove(plan);
  return {
    id: plan.id,
    kind: "plan",
    title: `Approve ${count} ${count === 1 ? "content" : "contents"}`,
    detail: plan.plan_name,
    since: plan.shoot_date ? `Shoot ${dayText(plan.shoot_date, now)}` : "",
    to: buildClientProductionPlanDetailPath(plan.id),
    action: "Review",
    name: plan.plan_name,
    day: plan.shoot_date,
  };
}

const toTaskRow = (task, now) => ({
  id: task.id,
  kind: "task",
  title: task.title,
  detail: task.waiting_note || task.projects?.project_name,
  since: task.eta_date ? `Due ${dayText(task.eta_date, now)}` : "",
  to: buildClientTaskDetailPath(task.id),
  action: "Answer",
  name: task.title,
  day: task.eta_date,
});

// Everything that waits for the client, as rows for Home. The lists behind the links show the same plans and tasks
export function getClientNeedsYouRows({ plans, tasks, clientId }, now = new Date()) {
  const planRows = sortPlansByShoot(groupClientPlans(plans).approve, now).map((plan) => toPlanRow(plan, now));
  const taskRows = groupClientTasks(tasks, clientId)
    .waiting.toSorted((a, b) => (a.eta_date ?? "9999").localeCompare(b.eta_date ?? "9999"))
    .map((task) => toTaskRow(task, now));
  return [...groupRows(planRows, PLANS_GROUP, now), ...groupRows(taskRows, TASKS_GROUP, now)];
}
