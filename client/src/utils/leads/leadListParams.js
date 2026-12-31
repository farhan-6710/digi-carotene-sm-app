import { LEAD_STAGES } from "@/constants/leads/leadStages";
import {
  DEFAULT_LEAD_FILTERS,
  LEAD_DATE_PRESETS,
  LEAD_FOLLOW_UP_FILTER_OPTIONS,
  LEAD_NON_FILTER_PARAMS,
  LEAD_PARAM,
  LEAD_SORT_KEYS,
} from "@/constants/leads/leadList";
import { SALES_FUNNEL_STAGES } from "@/constants/analytics-reports/sales-report/salesReport";
import { readLeadDateRange } from "@/utils/leads/leadDateFilter";

function list(params, key) {
  return (params.get(key) ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function oneOf(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

// A quick choice such as "this_month", or the exact dates that a number of the sales report sends
function dateFilter(value) {
  return readLeadDateRange(value) ? value : oneOf(value, LEAD_DATE_PRESETS, "all");
}

// URL query → filters. Unknown values fall back to defaults
export function parseLeadFilters(params) {
  const d = DEFAULT_LEAD_FILTERS;
  return {
    q: params.get(LEAD_PARAM.SEARCH) ?? "",
    stages: list(params, LEAD_PARAM.STAGE).filter((s) =>
      LEAD_STAGES.includes(s),
    ),
    owners: list(params, LEAD_PARAM.OWNER),
    sources: list(params, LEAD_PARAM.SOURCE),
    industries: list(params, LEAD_PARAM.INDUSTRY),
    services: list(params, LEAD_PARAM.SERVICE),
    created: dateFilter(params.get(LEAD_PARAM.CREATED)),
    moved: oneOf(params.get(LEAD_PARAM.MOVED), LEAD_DATE_PRESETS, d.moved),
    reached: oneOf(params.get(LEAD_PARAM.REACHED), SALES_FUNNEL_STAGES, d.reached),
    became: list(params, LEAD_PARAM.BECAME).filter((s) => LEAD_STAGES.includes(s)),
    becameIn: readLeadDateRange(params.get(LEAD_PARAM.BECAME_IN)) ? params.get(LEAD_PARAM.BECAME_IN) : d.becameIn,
    followUp: oneOf(params.get(LEAD_PARAM.FOLLOW_UP), LEAD_FOLLOW_UP_FILTER_OPTIONS, d.followUp),
    starred: params.get(LEAD_PARAM.STARRED) === "1",
    sort: oneOf(params.get(LEAD_PARAM.SORT), LEAD_SORT_KEYS, d.sort),
    dir: params.get(LEAD_PARAM.DIR) === "asc" ? "asc" : "desc",
  };
}

// Writes `patch` into a copy of `params`; default values are removed to keep URLs short
export function withLeadFilters(params, patch) {
  const next = new URLSearchParams(params);
  const merged = { ...parseLeadFilters(params), ...patch };
  const entries = [
    [LEAD_PARAM.SEARCH, merged.q.trim() ? merged.q : ""],
    [LEAD_PARAM.STAGE, merged.stages.join(",")],
    [LEAD_PARAM.OWNER, merged.owners.join(",")],
    [LEAD_PARAM.SOURCE, merged.sources.join(",")],
    [LEAD_PARAM.INDUSTRY, merged.industries.join(",")],
    [LEAD_PARAM.SERVICE, merged.services.join(",")],
    [LEAD_PARAM.CREATED, merged.created === "all" ? "" : merged.created],
    [LEAD_PARAM.MOVED, merged.moved === "all" ? "" : merged.moved],
    [LEAD_PARAM.REACHED, merged.reached],
    [LEAD_PARAM.BECAME, merged.became.join(",")],
    [LEAD_PARAM.BECAME_IN, merged.becameIn === "all" ? "" : merged.becameIn],
    [LEAD_PARAM.FOLLOW_UP, merged.followUp === "all" ? "" : merged.followUp],
    [LEAD_PARAM.STARRED, merged.starred ? "1" : ""],
    [LEAD_PARAM.SORT, merged.sort === DEFAULT_LEAD_FILTERS.sort ? "" : merged.sort],
    [LEAD_PARAM.DIR, merged.dir === DEFAULT_LEAD_FILTERS.dir ? "" : merged.dir],
  ];
  for (const [key, value] of entries) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  // Other filters give another list, so start at its first page
  next.delete(LEAD_PARAM.PAGE);
  return next;
}

// How many filters (not search/sort) are active — the number on the Filter button
export function countActiveLeadFilters(filters) {
  return [
    filters.stages.length > 0,
    filters.owners.length > 0,
    filters.sources.length > 0,
    filters.industries.length > 0,
    filters.services.length > 0,
    filters.created !== "all",
    filters.moved !== "all",
    filters.reached !== "",
    filters.became.length > 0,
    filters.followUp !== "all",
    filters.starred,
  ].filter(Boolean).length;
}

// Query string stored in a saved view (filters only)
export function savedViewQuery(params) {
  const next = new URLSearchParams(params);
  for (const key of LEAD_NON_FILTER_PARAMS) next.delete(key);
  return next.toString();
}

// The page of the list in the address, starting at 1
export function pageFromParams(params) {
  return Math.max(1, Math.floor(Number(params.get(LEAD_PARAM.PAGE))) || 1);
}
