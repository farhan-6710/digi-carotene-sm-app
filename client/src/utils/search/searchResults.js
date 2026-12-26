import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { buildDevProjectDetailPath } from "@/constants/routes/devProjectsRoutes";
import { buildOtherProjectDetailPath } from "@/constants/routes/otherProjectsRoutes";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { ALL_TASKS_PATH, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { TASK_DRAWER_PARAM } from "@/constants/tasks/taskDrawer";
import { TASK_FILTER_PARAMS, TASK_PROJECT_FILTER_PARAM } from "@/constants/tasks/taskFilters";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { encodeProjectKey } from "@/utils/projects/projectKindUtils";

const PROJECT_PAGES = { sm: buildProjectDetailPath, dev: buildDevProjectDetailPath, other: buildOtherProjectDetailPath };

// Drops characters that have a meaning in a database filter
export const cleanSearchTerm = (raw) => raw.replace(/[%,()*\\]/g, " ").replace(/\s+/g, " ").trim();

// " Client report PDF" in small letters, with a space before every word
const toWords = (text) => ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()}`;

// The pages where every typed word starts a word of their name or their other words. Without text all of them
export function findPages(pages, text) {
  const typed = toWords(text).trim().split(" ");
  return pages
    .filter((page) => typed.every((word) => toWords(`${page.label} ${page.words ?? ""}`).includes(` ${word}`)))
    .map(({ label, to }) => ({ id: to, kind: "page", label, hint: "", to }));
}

// What the server found, as rows with the page they open. The exact task key comes first. can: from usePermission.
// A result whose page this role may not open is left out
export function toSearchResults(found, term, can) {
  const wanted = term.trim().toUpperCase();
  const isExactKey = (key) => key.toUpperCase() === wanted;

  const tasks = [...found.tasks]
    .sort((a, b) => Number(isExactKey(b.key)) - Number(isExactKey(a.key)))
    .map(({ id, key, title, status }) => ({
      id,
      kind: "task",
      label: title,
      hint: `${key} · ${TASK_STATUS_LABELS[status] ?? status}`,
      to: `${TASKS_PATH}?${TASK_DRAWER_PARAM}=${key}`,
    }));
  const people = found.people.map(({ id, member_name }) => ({
    id,
    kind: "person",
    label: member_name,
    hint: "Tasks assigned to them",
    to: `${ALL_TASKS_PATH}?${TASK_FILTER_PARAMS.assignee}=${id}`,
  }));
  // Who may not open project pages gets the tasks of the project, if they may open those
  const projects = found.projects.map(({ id, kind, project_name }) => ({
    id,
    kind: "project",
    label: project_name,
    hint: can("projects.read") ? "" : "Tasks in this project",
    to: can("projects.read")
      ? PROJECT_PAGES[kind](id)
      : `${ALL_TASKS_PATH}?${TASK_PROJECT_FILTER_PARAM}=${encodeURIComponent(encodeProjectKey(kind, id))}`,
  }));
  const clients = found.clients.map(({ id, client_name }) => ({
    id,
    kind: "client",
    label: client_name,
    hint: "",
    to: buildClientDetailPath(id),
  }));
  const leads = found.leads.map(({ id, name, company }) => ({
    id,
    kind: "lead",
    label: name,
    hint: company ?? "",
    to: buildLeadDetailPath(id),
  }));

  const canOpenTasks = can("tasks.read");

  return [
    ...(canOpenTasks ? [...tasks, ...people] : []),
    ...(canOpenTasks || can("projects.read") ? projects : []),
    ...(can("clients.read") ? clients : []),
    ...(can("leads.read") ? leads : []),
  ];
}
