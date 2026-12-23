import { DEFAULT_PERIOD } from "@/constants/shared/periods";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";

const PRESET_PARAMS = ["this_month", "last_month", "last_3_months"];

// A period as text for the address: "last_month", "2026-11", "2026-11-01_2026-11-20" or "all"
export function toPeriodParam(period) {
  if (period.mode === "all") return "all";
  if (period.mode === "month") return `${period.year}-${String(period.month).padStart(2, "0")}`;
  if (period.mode === "range") return `${serializeUrlDate(period.from)}_${serializeUrlDate(period.to)}`;
  return period.period;
}

// The period of the address. A text that is no period gives this month
export function readPeriodParam(text) {
  if (text === "all") return { mode: "all" };
  if (PRESET_PARAMS.includes(text)) return { mode: "period", period: text };
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(text)) {
    const [year, month] = text.split("-").map(Number);
    return { mode: "month", year, month };
  }
  const [from, to] = text.split("_").map(parseUrlDateParam);
  return from && to && from <= to ? { mode: "range", from, to } : DEFAULT_PERIOD;
}
