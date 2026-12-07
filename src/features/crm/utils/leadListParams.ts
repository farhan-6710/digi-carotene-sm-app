import { LEAD_STAGES } from "@/features/crm/constants/leadStages";
import {
  DEFAULT_LEAD_FILTERS,
  LEAD_DATE_PRESETS,
  LEAD_FOLLOW_UP_FILTER_OPTIONS,
  LEAD_NON_FILTER_PARAMS,
  LEAD_PARAM,
  LEAD_SORT_KEYS,
} from "@/features/crm/constants/leadList";
import type { LeadListFilters } from "@/features/crm/types/leadListTypes";
import type { LeadStage } from "@/features/crm/types/types";

function list(params: URLSearchParams, key: string): string[] {
  return (params.get(key) ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function oneOf<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** URL query → filters. Unknown values fall back to defaults. */
export function parseLeadFilters(params: URLSearchParams): LeadListFilters {
  const d = DEFAULT_LEAD_FILTERS;
  return {
    q: params.get(LEAD_PARAM.SEARCH) ?? "",
    stages: list(params, LEAD_PARAM.STAGE).filter((s): s is LeadStage =>
      LEAD_STAGES.includes(s as LeadStage),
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
export function withLeadFilters(
  params: URLSearchParams,
  patch: Partial<LeadListFilters>,
): URLSearchParams {
  const next = new URLSearchParams(params);
  const merged = { ...parseLeadFilters(params), ...patch };
  const entries: [string, string][] = [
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
export function countActiveLeadFilters(filters: LeadListFilters): number {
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

/** Query string stored in a saved view (filters only, no list/board mode). */
export function savedViewQuery(params: URLSearchParams): string {
  const next = new URLSearchParams(params);
  for (const key of LEAD_NON_FILTER_PARAMS) next.delete(key);
  next.delete(LEAD_PARAM.CLOSED);
  return next.toString();
}

/** Applies a saved/system view while keeping the current list/board mode. */
export function applyViewQuery(params: URLSearchParams, query: string): URLSearchParams {
  const next = new URLSearchParams(query);
  const view = params.get(LEAD_PARAM.VIEW);
  if (view) next.set(LEAD_PARAM.VIEW, view);
  return next;
}
