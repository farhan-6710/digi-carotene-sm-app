import {
  GROWTH_AD_ACCOUNT_PARAM,
  GROWTH_ORGANIC_ACCOUNT_PARAM,
} from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import type { AssistantToolArgs } from "@/shared/types/assistant";

/** Trimmed string argument, or undefined when missing or blank. */
export function text(args: AssistantToolArgs, key: string): string | undefined {
  const value = args[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/** Every word of the query appears in the text (case-insensitive); no query matches all. */
export function matches(haystack: string, query: string | undefined): boolean {
  if (!query) return true;
  const lower = haystack.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => lower.includes(word));
}

export function withAccountParam(path: string, adAccountId: string): string {
  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
}

export function withOrganicParam(path: string, organicAccountId: string): string {
  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}${GROWTH_ORGANIC_ACCOUNT_PARAM}=${organicAccountId}`;
}
