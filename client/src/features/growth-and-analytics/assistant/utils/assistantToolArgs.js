import {
  GROWTH_AD_ACCOUNT_PARAM,
  GROWTH_ORGANIC_ACCOUNT_PARAM,
} from "@/features/growth-and-analytics/constants/shared/growthUrlParams";

/** Trimmed string argument, or undefined when missing or blank. */
export function text(args, key) {
  const value = args[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/** Every word of the query appears in the text (case-insensitive); no query matches all. */
export function matches(haystack, query) {
  if (!query) return true;
  const lower = haystack.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => lower.includes(word));
}

export function withAccountParam(path, adAccountId) {
  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
}

export function withOrganicParam(path, organicAccountId) {
  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}${GROWTH_ORGANIC_ACCOUNT_PARAM}=${organicAccountId}`;
}
