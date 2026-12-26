// The tasks of a tab: all, raised by me, or raised for me
export function filterTasksByTab(tasks, tab, teamMemberId) {
  if (!teamMemberId || tab === "all") return tasks;

  if (tab === "raised_by_me") {
    return tasks.filter(
      (task) => task.created_by_team_member_id === teamMemberId,
    );
  }

  return tasks.filter(
    (task) =>
      task.assignees.some(
        (assignee) => assignee.team_member_id === teamMemberId,
      ) ||
      task.assigned_to_team_member_id === teamMemberId ||
      task.followers.some((member) => member.id === teamMemberId),
  );
}

// Whose a task is (docs: "Whose is it"). person: { memberId, updateScope, deleteScope }, the scopes from getScope:
// "all", "own" or null. Components ask useTaskAccess

const isRaiser = (task, memberId) => Boolean(memberId) && task.created_by_team_member_id === memberId;

const managesProject = (task, memberId) => Boolean(memberId) && task.projects?.manager_id === memberId;

const doesTask = (task, memberId) =>
  Boolean(memberId) &&
  (task.assigned_to_team_member_id === memberId || task.assignees.some((row) => row.team_member_id === memberId));

// May act for everyone on the task: change every status, complete it anyway, delete comments of others
export function managesTask(task, { memberId, updateScope }) {
  if (updateScope === "all") return true;
  return updateScope === "own" && managesProject(task, memberId);
}

// "own": raised it, does it, or manages its project
export function canEditTask(task, { memberId, updateScope }) {
  if (updateScope === "all") return true;
  return (
    updateScope === "own" && (isRaiser(task, memberId) || doesTask(task, memberId) || managesProject(task, memberId))
  );
}

// "own": manages its project, or raised it and nobody has started yet
export function canDeleteTask(task, { memberId, deleteScope }) {
  if (deleteScope === "all") return true;
  if (deleteScope !== "own") return false;
  return managesProject(task, memberId) || (isRaiser(task, memberId) && task.status === "todo");
}
