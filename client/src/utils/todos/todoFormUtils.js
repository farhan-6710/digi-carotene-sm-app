import { toDateAndTime, toPostDateTimeValue } from "@/utils/posts/postScheduleUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// A due time of 7:00 PM means "that day", not a chosen time. Tasks do the same
export const END_OF_DAY_TIME = "7:00 PM";

// A new to-do that is due today, as the server gets it
export const toNewTodo = (title, today = new Date()) => ({
  title,
  description: "",
  eta_date: serializeUrlDate(today),
  eta_time: END_OF_DAY_TIME,
  status: "pending",
});

// What the form starts with. todo: null is a new one
export function toTodoForm(todo) {
  const { title, description, eta_date, eta_time } = todo ?? toNewTodo("");
  return { title, description: description ?? "", due: toPostDateTimeValue(eta_date, eta_time) };
}

// What the server gets, or null while the title or the due date is still missing
export function toTodoData({ title, description, due }) {
  const dueColumns = toDateAndTime(due);
  if (!dueColumns || !title.trim()) return null;
  return { title, description, eta_date: dueColumns.date, eta_time: dueColumns.time };
}
