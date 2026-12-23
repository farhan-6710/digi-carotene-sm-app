function countDigits(value) {
  const abs = Math.abs(value);
  if (abs < 1) return 1;
  return Math.floor(Math.log10(abs)) + 1;
}

// The full number up to 4 digits, and a short one after that, such as 2.3M
export function formatCompact(value) {
  if (!Number.isFinite(value)) return "0";

  if (countDigits(value) <= 4) {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    }).format(value);
  }

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

// Conversions can be parts of one, because Google shares one between several ads
export function formatConversions(value) {
  return formatNumber(Number(value.toFixed(1)));
}

export function formatPercent(value) {
  return `${value.toFixed(1)}%`;
}

export function formatCurrency(value, currency = "INR") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

// Short money for the side of a chart, such as ₹2.3K
export function formatCompactCurrency(value, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatCpm(value, currency = "INR") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatFrequency(value) {
  return value.toFixed(2);
}

// `yyyy-MM-dd` → "Jan" (parsed as local time to avoid timezone drift).
export function monthLabel(dateStr) {
  return new Date(`${dateStr}T00:00:00`).toLocaleString("en-US", {
    month: "short",
  });
}

// `yyyy-MM-dd` → "Jan 5".
export function dayLabel(dateStr) {
  return new Date(`${dateStr}T00:00:00`).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
  });
}

// What Meta calls OUTCOME_LEADS or LEAD_GENERATION, as people read it: "Leads", "Lead generation"
export function formatCampaignObjective(objective) {
  if (!objective) return "—";
  const words = objective.replace(/^OUTCOME_/, "").replaceAll("_", " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
