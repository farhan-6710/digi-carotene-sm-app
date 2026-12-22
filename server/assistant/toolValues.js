import { isId } from "../lib/checkId";
import { isCalendarDate } from "../lib/isDate";

// The most rows a tool gives Gemini
export const MAX_RESULTS = 12;
export const MAX_POSTS = 12;

// The names of these in the address of a page
const AD_ACCOUNT_PARAM = "adAccount";
const ORGANIC_ACCOUNT_PARAM = "account";

// A text that Gemini gave, without spaces around it. Undefined when it is missing or empty
export function text(args, key) {
  const value = args[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

// True when every word of the search is in the text. Without a search everything matches
export function matches(haystack, query) {
  if (!query) return true;
  const lower = haystack.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => lower.includes(word));
}

// Say what is wrong with the period, or nothing when it is fine
export function findPeriodProblem({ from, to }) {
  if ((from && !isCalendarDate(from)) || (to && !isCalendarDate(to))) return "Pick a valid period.";
}

// Say what is wrong with the ad account or the period, or nothing when they are fine
export function findAdProblem({ adAccountId, from, to }) {
  if (!isId(adAccountId)) return "Pick an ad account.";
  return findPeriodProblem({ from, to });
}

// Links to a page of our app, with the account it should show
export const withAdAccount = (path, adAccountId) => `${path}?${AD_ACCOUNT_PARAM}=${adAccountId}`;
export const withOrganicAccount = (path, organicAccountId) => `${path}?${ORGANIC_ACCOUNT_PARAM}=${organicAccountId}`;
