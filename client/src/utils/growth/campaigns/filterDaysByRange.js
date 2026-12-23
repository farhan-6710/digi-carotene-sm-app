// The rows of the days in the period, first and last day included. An empty period keeps every day
export function filterDaysByRange(rows, { from, to }) {
  return rows.filter((row) => (!from || row.metric_date >= from) && (!to || row.metric_date <= to));
}
