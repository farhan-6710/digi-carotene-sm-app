import { isId } from "../checkId";
import { isDate } from "../dates";
import { isFilled } from "../isFilled";

// A link that would run code instead of opening a page
const CODE_LINK_PATTERN = /^\s*(javascript|data|vbscript):/i;
export const isCodeLink = (value) => CODE_LINK_PATTERN.test(value);

// Why a project of any kind can't be saved, or null when it can. The form shows this text in a toast
export function findProjectProblem({ project_name, client_id, manager_id, team_member_ids, start_date, eta_date }) {
  if (!isFilled(project_name)) return "Project name is required.";
  if (!client_id) return "Client is required.";
  if (!isId(client_id)) return "Pick a client from the list.";
  if (!manager_id) return "Manager is required.";
  if (!isId(manager_id)) return "Pick a manager from the list.";
  if (!Array.isArray(team_member_ids) || !team_member_ids.filter(Boolean).every(isId)) {
    return "Pick team members from the list.";
  }
  if (start_date && !isDate(start_date)) return "Enter a valid start date.";
  if (eta_date && !isDate(eta_date)) return "Enter a valid due date.";
  return null;
}

// The columns that every kind of project has
export function toProjectColumns({ project_name, client_id, manager_id, start_date, eta_date }) {
  return {
    project_name: project_name.trim(),
    client_id,
    manager_id,
    start_date: start_date || null,
    eta_date: eta_date || null,
  };
}
