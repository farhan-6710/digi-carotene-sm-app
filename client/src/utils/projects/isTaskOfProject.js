// A task belongs to one project of any kind: social media, development or other
export const isTaskOfProject = (task, projectId) =>
  [task.sm_project_id, task.dev_project_id, task.other_project_id].includes(projectId);
