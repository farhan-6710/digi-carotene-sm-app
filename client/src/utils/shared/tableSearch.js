// Whether one of the values contains the search text
export function matchesTableSearch(query, fields) {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }

  return fields.some((field) => (field ?? "").toLowerCase().includes(needle));
}
