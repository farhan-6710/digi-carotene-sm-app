import { CLIENT_TASK_STATUS_LABELS } from "@/constants/client-portal/clientStatusWords";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";

// The four steps of a task in the words of a client
export const CLIENT_TASK_STEP_NAMES = ["todo", "in_progress", "in_review", "done"].map(
  (status) => CLIENT_TASK_STATUS_LABELS[status],
);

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

const NEXT_STEP_TEXTS = {
  todo: "Nothing for you to do. The team has not started yet.",
  in_progress: "Nothing for you to do. The team is working on it.",
  in_review: "Nothing for you to do. The team checks the work.",
  waiting_on_client: "The team needs an answer from you.",
  blocked: "This task is on hold. The team takes care of it.",
  done: "Nothing. This task is done.",
  cancelled: "Nothing. This task was cancelled.",
};

// What happens next with a task, for the client: the question or the reason of the team, when they wrote one
export function getClientNextStepText(task) {
  if (isWaitingForClient(task) && task.waiting_note) return task.waiting_note;
  if (task.status === "blocked" && task.blocked_reason) return `On hold: ${task.blocked_reason}`;
  return NEXT_STEP_TEXTS[task.status];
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
