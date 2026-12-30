const PRIORITY_RANK = { low: 0, medium: 1, high: 2 };

const byDue = (a, b) => a.eta_date.localeCompare(b.eta_date) || a.eta_time.localeCompare(b.eta_time);
const byPriority = (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];

// How two tasks compare in each order of TASK_SORTS
const COMPARE = {
  eta_asc: byDue,
  eta_desc: (a, b) => byDue(b, a),
  priority_asc: (a, b) => byPriority(a, b) || byDue(a, b),
  priority_desc: (a, b) => byPriority(b, a) || byDue(a, b),
  title_asc: (a, b) => a.title.localeCompare(b.title) || byDue(a, b),
  newest: (a, b) => b.created_at.localeCompare(a.created_at),
  oldest: (a, b) => a.created_at.localeCompare(b.created_at),
  updated: (a, b) => b.updated_at.localeCompare(a.updated_at),
};

export const sortTasks = (tasks, sort) => tasks.toSorted(COMPARE[sort] ?? byDue);
