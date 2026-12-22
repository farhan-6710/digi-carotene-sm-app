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
} from "@/utils/posts/postsManagementUrlParams";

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

// What the address of the Add Posts page says: the day and project to start with, and where "Back" goes
export function readAddPostsAddress(searchParams) {
  const date = parseUrlDateParam(searchParams.get(POSTS_DATE_PARAM)) ?? null;
  const openedFrom = searchParams.get(POSTS_FROM_PARAM);
  const projectId = searchParams.get(POSTS_PROJECT_PARAM)?.trim();
  const project = projectId
    ? { projectId, projectName: searchParams.get(POSTS_PROJECT_NAME_PARAM)?.trim() ?? "" }
    : null;

  if (openedFrom === POSTS_FROM_PROJECT) {
    const backPath = project ? buildProjectDetailPath(projectId) : POSTS_MANAGEMENT_PATH;
    return { date, project, isProjectLocked: project !== null, backPath, backLabel: "Back to project" };
  }
  if (openedFrom === POSTS_FROM_DAY && date) {
    return { date, project, isProjectLocked: false, backPath: buildPostsDayPath(date), backLabel: "Back to day" };
  }
  return { date, project, isProjectLocked: false, backPath: POSTS_MANAGEMENT_PATH, backLabel: "Back to posts" };
}
