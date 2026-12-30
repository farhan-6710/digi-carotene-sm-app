function sortActiveFirst(items) {
  return [...items].sort((a, b) => Number(b.is_active) - Number(a.is_active));
}

// The clients or projects that match the active filter
export function filterClientsByStatus(items, filter) {
  if (filter === "all") {
    return sortActiveFirst(items);
  }

  if (filter === "active") {
    return items.filter((item) => item.is_active);
  }

  return items.filter((item) => !item.is_active);
}
