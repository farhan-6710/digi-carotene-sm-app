/** Apply optional from/to bounds on a date column. Returns the same builder type. */
export function applyMetricDateRange(query, range, column) {
  let next = query;
  if (range.from) next = next.gte(column, range.from);
  if (range.to) next = next.lte(column, range.to);
  return next;
}
