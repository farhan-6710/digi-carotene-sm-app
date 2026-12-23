import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { statusOptions } from "@/constants/posts/postsManagement";
import {
  parseUrlDateParam,
  serializeUrlDate,
} from "@/utils/shared/urlDateParams";

export const POSTS_SHOW_PARAM = "show";
export const POSTS_DATE_PARAM = "date";
export const POSTS_TIME_PARAM = "time";
export const POSTS_VIEW_PARAM = "view";
export const POSTS_PROJECT_PARAM = "project";
export const POSTS_PROJECT_NAME_PARAM = "projectName";
export const POSTS_FROM_PARAM = "from";
export const POSTS_FROM_DAY = "day";
export const POSTS_FROM_PROJECT = "project";
export const POSTS_CLIENTS_PARAM = "clients";
export const POSTS_PROJECTS_PARAM = "projects";
const POSTS_STATUS_PARAM = "status";
const POSTS_LIST_FROM_PARAM = "listFrom";
const POSTS_LIST_TO_PARAM = "listTo";

export function parsePostsDateFromSearchParams(searchParams) {
  return parseUrlDateParam(searchParams.get(POSTS_DATE_PARAM));
}

export function buildPostsDateSearchParams(date, existing) {
  const params = new URLSearchParams(existing);
  params.set(POSTS_DATE_PARAM, serializeUrlDate(date));
  return params;
}

export function parseFilterIdsParam(searchParams, key) {
  const raw = searchParams.get(key);
  if (!raw) return [];
  return raw.split(",").filter(Boolean);
}

export function setFilterIdsParam(params, key, ids) {
  if (ids.length === 0) {
    params.delete(key);
  } else {
    params.set(key, ids.join(","));
  }
}

export function parsePostsStatusParam(searchParams) {
  const raw = searchParams.get(POSTS_STATUS_PARAM);
  if (!raw || raw === POST_STATUS_SELECT_ALL) {
    return POST_STATUS_SELECT_ALL;
  }
  return statusOptions.includes(raw)
    ? raw
    : POST_STATUS_SELECT_ALL;
}

export function setPostsStatusParam(params, status) {
  if (status === POST_STATUS_SELECT_ALL) {
    params.delete(POSTS_STATUS_PARAM);
  } else {
    params.set(POSTS_STATUS_PARAM, status);
  }
}

export function parsePostsListDateRange(searchParams) {
  const from = parseUrlDateParam(searchParams.get(POSTS_LIST_FROM_PARAM));
  if (!from) return undefined;
  const to =
    parseUrlDateParam(searchParams.get(POSTS_LIST_TO_PARAM)) ?? from;
  return { from, to };
}

export function setPostsListDateRange(params, range) {
  if (!range) {
    params.delete(POSTS_LIST_FROM_PARAM);
    params.delete(POSTS_LIST_TO_PARAM);
    return;
  }
  params.set(POSTS_LIST_FROM_PARAM, serializeUrlDate(range.from));
  params.set(POSTS_LIST_TO_PARAM, serializeUrlDate(range.to));
}
