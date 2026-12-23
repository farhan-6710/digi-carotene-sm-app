import { CLIENT_TASK_STATUS_LABELS } from "@/constants/client-portal/clientStatusWords";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";

const isOpen = (task) => task.status !== "done" && task.status !== "cancelled";

// A task waits for the client when the team asked them something, or when the client has to do it and did not finish it
export function isWaitingForClient(task, clientId) {
  if (task.status === "waiting_on_client") return true;
  const isTheirs = task.assignees.some((assignee) => assignee.client_id === clientId);
  return isTheirs && (task.status === "todo" || task.status === "in_progress");
}

// The status of a task for StatusLabel, orange when it waits for the client
export function getClientTaskStatus(task, clientId) {
  const needsYou = isWaitingForClient(task, clientId);
  return {
    label: needsYou ? CLIENT_TASK_STATUS_LABELS.waiting_on_client : CLIENT_TASK_STATUS_LABELS[task.status],
    ...TASK_STEPS[task.status],
    needsYou,
  };
}

// The tasks for each choice above the list. In "open", those that wait for the client come first
export function groupClientTasks(tasks, clientId) {
  const waiting = tasks.filter((task) => isWaitingForClient(task, clientId));
  const others = tasks.filter((task) => isOpen(task) && !isWaitingForClient(task, clientId));
  return {
    open: [...waiting, ...others],
    waiting,
    closed: tasks.filter((task) => !isOpen(task)),
  };
}
