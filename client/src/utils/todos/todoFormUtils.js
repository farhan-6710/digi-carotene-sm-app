import { toPostDateTimeValue, toRepositoryDateTime } from "@/utils/posts/postScheduleUtils";

// What the form starts with. todo: null is a new one
export function toTodoForm(todo) {
  return {
    title: todo?.title ?? "",
    description: todo?.description ?? "",
    eta: todo ? toPostDateTimeValue(todo.eta_date, todo.eta_time) : null,
    status: todo?.status ?? "pending",
  };
}

// What the server gets, or null while the title or the ETA is still missing
export function toTodoData({ title, description, eta, status }) {
  const etaColumns = toRepositoryDateTime(eta);
  if (!etaColumns || !title.trim()) return null;
  return { title, description, eta_date: etaColumns.date, eta_time: etaColumns.time, status };
}
