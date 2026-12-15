import { VIEW_EXCLUDED_PARAMS } from "@/features/tasks-management/constants/taskViews";

/** The part of the page URL worth saving. */
export function toViewQuery(params: URLSearchParams): string {
  const kept = new URLSearchParams(params);
  VIEW_EXCLUDED_PARAMS.forEach((name) => kept.delete(name));
  return kept.toString();
}
