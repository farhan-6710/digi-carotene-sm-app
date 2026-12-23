import { DEFAULT_POST_TIME, POST_AVAILABLE_TIMES } from "@/constants/posts/postSchedule";
import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import {
  parseUrlDateParam,
  serializeUrlDate,
} from "@/utils/shared/urlDateParams";
import {
  POSTS_DATE_PARAM,
  POSTS_FROM_DAY,
  POSTS_FROM_PARAM,
  POSTS_FROM_PROJECT,
  POSTS_PROJECT_NAME_PARAM,
  POSTS_PROJECT_PARAM,
  POSTS_SHOW_PARAM,
  POSTS_TIME_PARAM,
} from "@/utils/posts/postsManagementUrlParams";

export const POSTS_PATH = `${TEAM_PORTAL_BASE_PATH}/posts`;
export const ADD_POSTS_PATH = `${POSTS_PATH}/add`;

// The posts of all dates that wait for someone: ?show=late or ?show=changes
export const LATE_POSTS_PATH = `${POSTS_PATH}?${POSTS_SHOW_PARAM}=late`;
export const CHANGES_POSTS_PATH = `${POSTS_PATH}?${POSTS_SHOW_PARAM}=changes`;

const POSTS_DAY_PATH = `${POSTS_PATH}/day`;

export function buildPostDetailPath(postId) {
  return `${POSTS_PATH}/${postId}`;
}

export function buildPostsDayPath(date, searchParams) {
  const base = `${POSTS_DAY_PATH}/${serializeUrlDate(date)}`;
  const query = searchParams?.toString();
  return query ? `${base}?${query}` : base;
}

export function buildPostsPath(date, searchParams) {
  const params = new URLSearchParams(searchParams);

  if (date) {
    params.set(POSTS_DATE_PARAM, serializeUrlDate(date));
  }

  const query = params.toString();
  return query
    ? `${POSTS_PATH}?${query}`
    : POSTS_PATH;
}

export function buildAddPostsPath(options) {
  const params = new URLSearchParams();

  if (options?.date) {
    params.set(POSTS_DATE_PARAM, serializeUrlDate(options.date));
  }

  if (options?.time) {
    params.set(POSTS_TIME_PARAM, options.time);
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
  return query ? `${ADD_POSTS_PATH}?${query}` : ADD_POSTS_PATH;
}

export function parsePostsDayDateParam(dateParam) {
  return parseUrlDateParam(dateParam ?? null) ?? null;
}

// What the address of the Add Posts page says: the day, time and project to start with, and where "Back" goes
export function readAddPostsAddress(searchParams) {
  const date = parseUrlDateParam(searchParams.get(POSTS_DATE_PARAM)) ?? null;
  const askedTime = searchParams.get(POSTS_TIME_PARAM);
  const time = POST_AVAILABLE_TIMES.includes(askedTime) ? askedTime : DEFAULT_POST_TIME;
  const openedFrom = searchParams.get(POSTS_FROM_PARAM);
  const projectId = searchParams.get(POSTS_PROJECT_PARAM)?.trim();
  const project = projectId
    ? { projectId, projectName: searchParams.get(POSTS_PROJECT_NAME_PARAM)?.trim() ?? "" }
    : null;

  if (openedFrom === POSTS_FROM_PROJECT) {
    const backPath = project ? buildProjectDetailPath(projectId) : POSTS_PATH;
    return { date, time, project, isProjectLocked: project !== null, backPath, backLabel: "Back to project" };
  }
  if (openedFrom === POSTS_FROM_DAY && date) {
    return { date, time, project, isProjectLocked: false, backPath: buildPostsDayPath(date), backLabel: "Back to day" };
  }
  return { date, time, project, isProjectLocked: false, backPath: buildPostsPath(date), backLabel: "Back to posts" };
}
