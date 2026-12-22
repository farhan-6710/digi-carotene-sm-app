import {
  parseUrlDateParam,
  serializeUrlDate,
} from "@/shared/utils/urlDateParams";
import {
  POSTS_DATE_PARAM,
  POSTS_FROM_DAY,
  POSTS_FROM_PARAM,
  POSTS_FROM_PROJECT,
  POSTS_PROJECT_NAME_PARAM,
  POSTS_PROJECT_PARAM,
} from "@/features/posts-management/utils/postsManagementUrlParams";

export const POSTS_MANAGEMENT_PATH = "/team-portal/posts-management";
const POSTS_ADD_PATH = `${POSTS_MANAGEMENT_PATH}/add-post`;
const POSTS_DAY_PATH = `${POSTS_MANAGEMENT_PATH}/day`;

export function buildPostDetailPath(postId) {
  return `${POSTS_MANAGEMENT_PATH}/${postId}`;
}

export function buildPostsDayPath(date, searchParams) {
  const base = `${POSTS_DAY_PATH}/${serializeUrlDate(date)}`;
  const query = searchParams?.toString();
  return query ? `${base}?${query}` : base;
}

export function buildPostsManagementPath(date, searchParams) {
  const params = new URLSearchParams(searchParams);

  if (date) {
    params.set(POSTS_DATE_PARAM, serializeUrlDate(date));
  }

  const query = params.toString();
  return query
    ? `${POSTS_MANAGEMENT_PATH}?${query}`
    : POSTS_MANAGEMENT_PATH;
}

export function buildAddPostsPath(options) {
  const params = new URLSearchParams();

  if (options?.date) {
    params.set(POSTS_DATE_PARAM, serializeUrlDate(options.date));
  }

  if (options?.projectId) {
    params.set(POSTS_PROJECT_PARAM, options.projectId);
  }

  if (options?.projectName) {
    params.set(POSTS_PROJECT_NAME_PARAM, options.projectName);
  }

  if (options?.returnToProject) {
    params.set(POSTS_FROM_PARAM, POSTS_FROM_PROJECT);
  } else if (options?.returnToDay) {
    params.set(POSTS_FROM_PARAM, POSTS_FROM_DAY);
  }

  const query = params.toString();
  return query ? `${POSTS_ADD_PATH}?${query}` : POSTS_ADD_PATH;
}

export function parsePostsDayDateParam(dateParam) {
  return parseUrlDateParam(dateParam ?? null) ?? null;
}

export function parseAddPostPrefillDate(searchParams) {
  return parseUrlDateParam(searchParams.get(POSTS_DATE_PARAM)) ?? null;
}

export function parseAddPostReturnToDay(searchParams) {
  return searchParams.get(POSTS_FROM_PARAM) === POSTS_FROM_DAY;
}

export function parseAddPostReturnToProject(searchParams) {
  return searchParams.get(POSTS_FROM_PARAM) === POSTS_FROM_PROJECT;
}

export function parseAddPostPrefillProject(searchParams) {
  const projectId = searchParams.get(POSTS_PROJECT_PARAM)?.trim();
  if (!projectId) {
    return null;
  }

  return {
    projectId,
    projectName: searchParams.get(POSTS_PROJECT_NAME_PARAM)?.trim() ?? "",
  };
}
