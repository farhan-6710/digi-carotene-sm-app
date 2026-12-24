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

// How a number compares to the period before: "+25%" with the note "from the previous period". Without a change only the
// note, and null when there is nothing to compare
export function formatDelta(current, previous) {
  if (previous === null) return null;
  if (current === previous) return { note: "The same as the previous period" };
  if (previous === 0) return { text: `+${current}`, note: "from 0 in the previous period", up: true };
  const pct = Math.round(((current - previous) / previous) * 100);
  return { text: `${pct >= 0 ? "+" : ""}${pct}%`, note: "from the previous period", up: current > previous };
}
