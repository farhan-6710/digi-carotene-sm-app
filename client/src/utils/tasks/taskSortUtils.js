const PRIORITY_RANK = {
  low: 0,
  medium: 1,
  high: 2,
};

function compareEta(a, b) {
  const byDate = a.eta_date.localeCompare(b.eta_date);
  if (byDate !== 0) return byDate;
  return a.eta_time.localeCompare(b.eta_time);
}

function comparePriority(a, b) {
  return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
}

export function sortTasks(tasks, sort) {
  const next = [...tasks];
  next.sort((a, b) => {
    switch (sort) {
      case "eta_asc":
        return compareEta(a, b);
      case "eta_desc":
        return compareEta(b, a);
      case "priority_asc":
        return comparePriority(a, b) || compareEta(a, b);
      case "priority_desc":
        return comparePriority(b, a) || compareEta(a, b);
      case "title_asc":
        return a.title.localeCompare(b.title) || compareEta(a, b);
      case "newest":
        return b.created_at.localeCompare(a.created_at);
      case "oldest":
        return a.created_at.localeCompare(b.created_at);
      case "updated":
        return b.updated_at.localeCompare(a.updated_at);
      default:
        return compareEta(a, b);
    }
  });
  return next;
}
