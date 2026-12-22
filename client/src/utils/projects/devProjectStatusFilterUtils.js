const STATUS_SORT_ORDER = {
  active: 0,
  inactive: 1,
  completed: 2,
};

export function filterByDevProjectStatus(items, filter) {
  if (filter === "all") {
    return [...items].sort(
      (a, b) => STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status],
    );
  }

  return items.filter((item) => item.status === filter);
}
