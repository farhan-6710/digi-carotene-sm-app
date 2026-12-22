import { LEAD_STAGES } from "@/constants/crm/leadStages";
import {
  DEFAULT_LEAD_FILTERS,
  LEAD_DATE_PRESETS,
  LEAD_FOLLOW_UP_FILTER_OPTIONS,
  LEAD_NON_FILTER_PARAMS,
  LEAD_PARAM,
  LEAD_SORT_KEYS,
} from "@/constants/crm/leadList";

function list(params, key) {
  return (params.get(key) ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function oneOf(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

/** URL query → filters. Unknown values fall back to defaults. */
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
    created: oneOf(params.get(LEAD_PARAM.CREATED), LEAD_DATE_PRESETS, d.created),
    moved: oneOf(params.get(LEAD_PARAM.MOVED), LEAD_DATE_PRESETS, d.moved),
    followUp: oneOf(params.get(LEAD_PARAM.FOLLOW_UP), LEAD_FOLLOW_UP_FILTER_OPTIONS, d.followUp),
    sort: oneOf(params.get(LEAD_PARAM.SORT), LEAD_SORT_KEYS, d.sort),
    dir: params.get(LEAD_PARAM.DIR) === "asc" ? "asc" : "desc",
  };
}

/** Writes `patch` into a copy of `params`; default values are removed to keep URLs short. */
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
    [LEAD_PARAM.FOLLOW_UP, merged.followUp === "all" ? "" : merged.followUp],
    [LEAD_PARAM.SORT, merged.sort === DEFAULT_LEAD_FILTERS.sort ? "" : merged.sort],
    [LEAD_PARAM.DIR, merged.dir === DEFAULT_LEAD_FILTERS.dir ? "" : merged.dir],
  ];
  for (const [key, value] of entries) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  return next;
}

/** How many filters (not search/sort) are active — shown on the mobile Filters button. */
export function countActiveLeadFilters(filters) {
  return [
    filters.stages.length > 0,
    filters.owners.length > 0,
    filters.sources.length > 0,
    filters.industries.length > 0,
    filters.services.length > 0,
    filters.created !== "all",
    filters.moved !== "all",
    filters.followUp !== "all",
  ].filter(Boolean).length;
}

/** Query string stored in a saved view (filters only). */
export function savedViewQuery(params) {
  const next = new URLSearchParams(params);
  for (const key of LEAD_NON_FILTER_PARAMS) next.delete(key);
  next.delete(LEAD_PARAM.CLOSED);
  return next.toString();
}

// What the empty list says: there are no leads yet, or the filters hide them all
export function emptyListMessage(filters, showDeleted) {
  if (showDeleted) return "No deleted leads. Deleted leads can be restored here.";
  if (countActiveLeadFilters(filters) > 0 || filters.q) {
    return "No leads match these filters. Clear filters to see all leads.";
  }
  return 'No leads yet. Click "Add lead" or import a CSV from Settings to get started.';
}
