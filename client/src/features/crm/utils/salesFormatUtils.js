const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function formatInr(value) {
  return inr.format(value);
}

export function formatPercent(ratio) {
  return ratio === null ? "—" : `${Math.round(ratio * 100)}%`;
}

export function formatHours(hours) {
  if (hours === null) return "—";
  return hours < 1 ? `${Math.round(hours * 60)} min` : `${hours.toFixed(1)} h`;
}

export function formatDays(days) {
  return days === null ? "—" : `${days.toFixed(days < 10 ? 1 : 0)} d`;
}

/** "+25% vs previous period" style delta; null when there is nothing to compare. */
export function formatDelta(current, previous) {
  if (previous === null) return null;
  if (previous === 0) return current === 0 ? { text: "No change", up: true } : { text: `+${current} new`, up: true };
  const pct = Math.round(((current - previous) / previous) * 100);
  return { text: `${pct >= 0 ? "+" : ""}${pct}% vs previous period`, up: pct >= 0 };
}
