function isDateInRange(date, range) {
  if (!range.from && !range.to) {
    return true;
  }

  if (range.from && date < range.from) {
    return false;
  }

  if (range.to && date > range.to) {
    return false;
  }

  return true;
}

export function filterCampaignMetricsByRange(rows, range) {
  return rows.filter((row) => isDateInRange(row.date, range));
}

export function filterAdsetMetricsByRange(rows, range) {
  return rows.filter((row) => isDateInRange(row.date, range));
}

export function filterAdMetricsByRange(rows, range) {
  return rows.filter((row) => isDateInRange(row.date, range));
}
