export function matchesListingSearch(query, fields) {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }

  return fields.some((field) => (field ?? "").toLowerCase().includes(needle));
}
