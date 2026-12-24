import { CLIENT_TASK_STATUS_LABELS } from "@/constants/client-portal/clientStatusWords";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";

const isOpen = (task) => task.status !== "done" && task.status !== "cancelled";

// A task waits for the client when the team asked them something
export const isWaitingForClient = (task) => task.status === "waiting_on_client";

// The status of a task for StatusLabel, orange when it waits for the client
export function getClientTaskStatus(task) {
  const needsYou = isWaitingForClient(task);
  return {
    label: needsYou ? CLIENT_TASK_STATUS_LABELS.waiting_on_client : CLIENT_TASK_STATUS_LABELS[task.status],
    ...TASK_STEPS[task.status],
    needsYou,
  };
}

// The tasks for each choice above the list. In "open", those that wait for the client come first
export function groupClientTasks(tasks) {
  const waiting = tasks.filter(isWaitingForClient);
  const others = tasks.filter((task) => isOpen(task) && !isWaitingForClient(task));
  return {
    open: [...waiting, ...others],
    waiting,
    closed: tasks.filter((task) => !isOpen(task)),
  };
}
