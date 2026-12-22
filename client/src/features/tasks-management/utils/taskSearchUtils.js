import { TASKS_MANAGEMENT_PATH, ALL_TASKS_PATH } from "@/features/tasks-management/constants/routes";
import { TASK_DRAWER_PARAM } from "@/features/tasks-management/constants/taskDrawer";
import { TASK_FILTER_PARAMS } from "@/features/tasks-management/constants/taskFilters";
import { TASK_PROJECT_FILTER_PARAM } from "@/features/tasks-management/constants/taskProjectFilter";
import { TASK_STATUS_LABELS } from "@/features/tasks-management/constants/taskStatuses";
import { encodeProjectKey } from "@/features/sm-projects/utils/projectKindUtils";

/** Drops characters that have a meaning in a database filter. */
export const cleanSearchTerm = (raw) => raw.replace(/[%,()*\\]/g, " ").replace(/\s+/g, " ").trim();

/** What to show while there is nothing to list. */
export function searchEmptyMessage(isLoading, query) {
  if (isLoading) return "Searching…";
  if (query) return "Nothing found.";
  return "Type a task key, title, person or project.";
}

const taskStatusLabel = (status) => TASK_STATUS_LABELS[status] ?? status;

/** Tasks first (the exact key at the very top), then people, then projects. */
export function toSearchResults(rows, term) {
  const wanted = term.trim().toUpperCase();
  const isExactKey = (key) => key.toUpperCase() === wanted;
  const tasks = [...rows.tasks]
    .sort((a, b) => Number(isExactKey(b.key)) - Number(isExactKey(a.key)))
    .map((task) => ({
      id: task.id,
      kind: "task",
      label: task.title,
      hint: `${task.key} · ${taskStatusLabel(task.status)}`,
      to: `${TASKS_MANAGEMENT_PATH}?${TASK_DRAWER_PARAM}=${task.key}`,
    }));
  const people = rows.people.map((person) => ({
    id: person.id,
    kind: "person",
    label: person.member_name,
    hint: "Tasks assigned to them",
    to: `${ALL_TASKS_PATH}?${TASK_FILTER_PARAMS.assignee}=${person.id}`,
  }));
  const projects = rows.projects.map((project) => ({
    id: project.id,
    kind: "project",
    label: project.project_name,
    hint: "Tasks in this project",
    to: `${ALL_TASKS_PATH}?${TASK_PROJECT_FILTER_PARAM}=${encodeURIComponent(encodeProjectKey(project.kind, project.id))}`,
  }));
  return [...tasks, ...people, ...projects];
}
