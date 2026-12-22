import { toPostDateTimeValue, toRepositoryDateTime } from "@/features/posts-management/utils/postScheduleUtils";

export const EMPTY_TEAM_TODO_FORM = {
  title: "",
  description: "",
  eta: null,
  status: "pending",
};

export function teamTodoToFormValues(todo) {
  return {
    title: todo.title,
    description: todo.description ?? "",
    eta: toPostDateTimeValue(todo.eta_date, todo.eta_time),
    status: todo.status,
  };
}

/** Create / update payload, or null when the title or ETA is missing. */
export function toTeamTodoInput(values) {
  const eta = toRepositoryDateTime(values.eta);
  if (!eta || !values.title.trim()) return null;
  return {
    title: values.title,
    description: values.description || null,
    etaDate: eta.date,
    etaTime: eta.time,
    status: values.status,
  };
}

/** Open and completed to-dos, keeping order. */
export function splitTodosByStatus(todos) {
  return {
    openTodos: todos.filter((todo) => todo.status !== "completed"),
    completedTodos: todos.filter((todo) => todo.status === "completed"),
  };
}
