export function filterTasksByStatus(tasks, statusFilter) {
  if (statusFilter === "all") return tasks;
  if (statusFilter === "incomplete") {
    return tasks.filter((task) => task.status !== "done" && task.status !== "cancelled");
  }
  return tasks.filter((task) => task.status === statusFilter);
}
