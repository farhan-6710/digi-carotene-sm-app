import { toIndiaDateAndTime } from "./indiaTime";

const PROJECT = `id, project_name, manager_id, manager:team_members!manager_id ( id, member_name ),
  clients ( id, client_name )`;

// Everything a task list shows. A subtask is a task with a parent_id
export const TASK_COLUMNS = `id, key, parent_id, title, description, type, priority, status, due_at, client_visible,
  sm_project_id, dev_project_id, other_project_id, client_id, created_by_team_member_id, assigned_to_team_member_id,
  reviewer_id, blocked_reason, waiting_note, version, created_at, updated_at,
  sm_project:sm_projects ( ${PROJECT} ), dev_project:dev_projects ( ${PROJECT} ), other_project:other_projects ( ${PROJECT} ),
  client:clients!client_id ( id, client_name ),
  created_by:team_members!created_by_team_member_id ( id, member_name ),
  assigned_to:team_members!assigned_to_team_member_id ( id, member_name ),
  task_followers ( team_member_id, team_members ( id, member_name ) ),
  task_assignees ( team_member_id, client_id, team_members ( id, member_name ), clients ( id, client_name ) ),
  blocked_by:task_dependencies!task_dependencies_task_id_fkey (
    task:tasks!task_dependencies_depends_on_id_fkey ( id, key, title, status, deleted_at ) )`;

// Tasks in the order of every list: the newest change first. The id keeps the order the same between two reads
export const selectTasks = (supabase, columns = TASK_COLUMNS) =>
  supabase.from("tasks").select(columns).order("updated_at", { ascending: false }).order("id");

// Several lists as one, with every task once and the newest change first
export function mergeTasks(lists) {
  const tasks = [...new Map(lists.flat().map((task) => [task.id, task])).values()];
  return tasks.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

// A person or client whose name this user may not see still counts, with a dash for a name
const toMember = (id, member) => (id ? (member ?? { id, member_name: "—" }) : null);
const toClient = (id, client) => (id ? { id, client_name: client?.client_name ?? "—" } : null);

// Old tasks have their only assignee on the task itself
function toAssignees(row) {
  const { assigned_to_team_member_id, assigned_to, client_id, client } = row;
  const saved = row.task_assignees.filter((assignee) => assignee.team_member_id || assignee.client_id);
  const isOnTask = !saved.length && (assigned_to_team_member_id || client_id);
  const rows = isOnTask
    ? [
        assigned_to_team_member_id
          ? { team_member_id: assigned_to_team_member_id, client_id: null, team_members: assigned_to }
          : { team_member_id: null, client_id, clients: client },
      ]
    : saved;
  return rows.map((assignee) => ({
    team_member_id: assignee.team_member_id,
    client_id: assignee.client_id,
    team_member: toMember(assignee.team_member_id, assignee.team_members),
    client: toClient(assignee.client_id, assignee.clients),
  }));
}

// A task as the app shows it: its one project, its people, what it waits for, and when it is due in India.
// A value that is undefined here is not sent
export function toTask(row) {
  const project = row.sm_project ?? row.dev_project ?? row.other_project;
  const due = toIndiaDateAndTime(row.due_at);
  return {
    ...row,
    sm_project: undefined,
    dev_project: undefined,
    other_project: undefined,
    task_followers: undefined,
    task_assignees: undefined,
    mine: undefined,
    due_at: undefined,
    eta_date: due.date,
    eta_time: due.time,
    projects: project ? { ...project, manager: toMember(project.manager_id, project.manager) } : null,
    client: toClient(row.client_id, row.client ?? project?.clients),
    followers: row.task_followers.map((follower) => toMember(follower.team_member_id, follower.team_members)),
    assignees: toAssignees(row),
    blocked_by: row.blocked_by.map((link) => link.task).filter(Boolean),
  };
}

// A task as the client portal shows it. Everything else stays with the team, such as why a task is blocked.
// Only the page of a subtask shows that
export function toClientTask(task) {
  return {
    id: task.id,
    parent_id: task.parent_id,
    title: task.title,
    description: task.description,
    type: task.type,
    priority: task.priority,
    status: task.status,
    blocked_reason: task.parent_id ? task.blocked_reason : undefined,
    waiting_note: task.waiting_note,
    eta_date: task.eta_date,
    eta_time: task.eta_time,
    created_at: task.created_at,
    updated_at: task.updated_at,
    sm_project_id: task.sm_project_id,
    dev_project_id: task.dev_project_id,
    other_project_id: task.other_project_id,
    projects: task.projects,
    client_id: task.client_id,
    client: task.client,
    created_by: task.created_by,
    assigned_to: task.assigned_to,
    assignees: task.assignees,
    followers: task.followers,
  };
}
