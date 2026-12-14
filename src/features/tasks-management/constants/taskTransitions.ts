import type { TaskTransition } from "@/features/tasks-management/types/transitions";

/** The task lifecycle. The `task_transition` database function enforces the same rules. */
export const TASK_TRANSITIONS: TaskTransition[] = [
  { id: "start", label: "Start", from: ["todo"], who: "assignee" },
  { id: "send_for_review", label: "Send for review", from: ["in_progress"], who: "assignee", input: "reviewer" },
  { id: "approve", label: "Approve", from: ["in_review"], who: "reviewer" },
  { id: "request_changes", label: "Request changes", from: ["in_review"], who: "reviewer", input: "note" },
  { id: "complete", label: "Complete", from: ["todo", "in_progress"], who: "assignee" },
  { id: "resume", label: "Resume", from: ["blocked", "waiting_on_client"], who: "assignee" },
  { id: "wait_on_client", label: "Waiting on client", from: ["todo", "in_progress"], who: "assignee", input: "note" },
  { id: "block", label: "Block", from: ["todo", "in_progress", "in_review"], who: "assignee", input: "note" },
  { id: "reopen", label: "Reopen", from: ["done"], who: "raiser", input: "note" },
  {
    id: "cancel",
    label: "Cancel task",
    from: ["todo", "in_progress", "in_review", "waiting_on_client", "blocked"],
    who: "raiser",
    input: "note",
  },
];
