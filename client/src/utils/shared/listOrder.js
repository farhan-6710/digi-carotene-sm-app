// A copy of the list with one item moved to another place
export function moveItem(items, from, to) {
  const rest = items.filter((_, index) => index !== from);
  return [...rest.slice(0, to), items[from], ...rest.slice(to)];
}

// A copy of the list in the order of these ids
export function sortByIds(items, ids) {
  return [...items].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}
