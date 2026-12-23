import { DEFAULT_TASK_GROUP, TASK_GROUP_PARAM } from "@/constants/tasks/taskGrouping";
import { OLD_VIEW_GROUP, VIEW_EXCLUDED_PARAMS, VIEW_PAGE_PARAM } from "@/constants/tasks/taskViews";

// What a saved view keeps: the filters in the address, how the list is grouped, and its page ("my" or "all")
export function toViewQuery(params, page) {
  const kept = new URLSearchParams(params);
  VIEW_EXCLUDED_PARAMS.forEach((name) => kept.delete(name));
  if (!kept.has(TASK_GROUP_PARAM)) kept.set(TASK_GROUP_PARAM, DEFAULT_TASK_GROUP);
  kept.set(VIEW_PAGE_PARAM, page);
  return kept.toString();
}

// A saved view as { page, search }. An older view has no page: it opens where the person is
export function fromViewQuery(query, currentPage) {
  const params = new URLSearchParams(query);
  const page = params.get(VIEW_PAGE_PARAM) ?? currentPage;
  params.delete(VIEW_PAGE_PARAM);
  if (!params.has(TASK_GROUP_PARAM)) params.set(TASK_GROUP_PARAM, OLD_VIEW_GROUP);
  return { page, search: params.toString() };
}
