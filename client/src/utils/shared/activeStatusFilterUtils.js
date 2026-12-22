function sortActiveFirst(items) {
  return [...items].sort((a, b) => Number(b.is_active) - Number(a.is_active));
}

export function filterByActiveStatus(items, filter) {
  if (filter === "all") {
    return sortActiveFirst(items);
  }

  if (filter === "active") {
    return items.filter((item) => item.is_active);
  }

  return items.filter((item) => !item.is_active);
}
