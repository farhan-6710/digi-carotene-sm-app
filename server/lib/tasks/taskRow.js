import { toIndiaDateAndTime } from "../indiaTime";

const PROJECT = `id, project_name, manager_id, manager:dc_team_members!manager_id ( id, member_name ),
  clients:dc_clients ( id, client_name )`;

// Everything a task list shows. A subtask is a task with a parent_id
export const TASK_COLUMNS = `id, key, parent_id, title, description, type, priority, status, due_at, client_visible,
  sm_project_id, dev_project_id, other_project_id, created_by_team_member_id, reviewer_id,
  blocked_reason, waiting_note, version, created_at, updated_at,
  sm_project:dc_sm_projects ( ${PROJECT} ), dev_project:dc_dev_projects ( ${PROJECT} ),
  other_project:dc_other_projects ( ${PROJECT} ),
  created_by:dc_team_members!created_by_team_member_id ( id, member_name ),
  task_followers:dc_task_followers ( team_member_id, team_members:dc_team_members ( id, member_name ) ),
  task_assignees:dc_task_assignees ( team_member_id, created_at, team_members:dc_team_members ( id, member_name ) ),
  blocked_by:dc_task_dependencies!dc_task_dependencies_task_id_fkey (
    task:dc_tasks!dc_task_dependencies_depends_on_id_fkey ( id, key, title, status ) )`;

// Tasks in the order of every list: the newest change first. The id keeps the order the same between two reads
export const selectTasks = (supabase, columns = TASK_COLUMNS) =>
  supabase.from("dc_tasks").select(columns).order("updated_at", { ascending: false }).order("id");

// Several lists as one, with every task once and the newest change first
export function mergeTasks(lists) {
  const tasks = [...new Map(lists.flat().map((task) => [task.id, task])).values()];
  return tasks.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

// A person whose name this user may not see still counts, with a dash for a name
const toMember = (id, member) => (id ? (member ?? { id, member_name: "—" }) : null);

// The people who do a task, the first one assigned on top
function toAssignees(rows) {
  const inOrder = rows.toSorted(
    (a, b) => a.created_at.localeCompare(b.created_at) || a.team_member_id.localeCompare(b.team_member_id),
  );
  return inOrder.map((row) => ({
    team_member_id: row.team_member_id,
    team_member: toMember(row.team_member_id, row.team_members),
  }));
}

// A task as the app shows it: its one project, its people, what it waits for, and when it is due in India.
// A value that is undefined here is not sent
export function toTask(row) {
  const project = row.sm_project ?? row.dev_project ?? row.other_project;
  const due = toIndiaDateAndTime(row.due_at);
  const assignees = toAssignees(row.task_assignees);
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
    followers: row.task_followers.map((follower) => toMember(follower.team_member_id, follower.team_members)),
    // The first assignee also stands on its own
    assigned_to_team_member_id: assignees[0]?.team_member_id ?? null,
    assigned_to: assignees[0]?.team_member ?? null,
    assignees,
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
    created_by: task.created_by,
    assigned_to: task.assigned_to,
    assignees: task.assignees,
    followers: task.followers,
  };
}
