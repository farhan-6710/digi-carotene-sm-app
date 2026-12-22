import { roundOff } from "@/features/growth-and-analytics/utils/shared/roundOff";

export function formatCompact(value) {
  return roundOff(value);
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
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

export function formatCampaignObjective(objective) {
  if (!objective) return "—";
  return objective
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
}
