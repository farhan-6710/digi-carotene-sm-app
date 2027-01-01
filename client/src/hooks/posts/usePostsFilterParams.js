import { useSearchParams } from "react-router";

import { ALL_POST_STATUSES } from "@/constants/posts/postStatusFilter";
import {
  POSTS_CLIENTS_PARAM,
  POSTS_PROJECTS_PARAM,
  parseFilterIdsParam,
  parsePostsStatusParam,
  setFilterIdsParam,
  setPostsStatusParam,
} from "@/utils/posts/postsUrlParams";

// The client, project and status filters of every list of posts. They are in the address, so a link keeps them
export function usePostsFilterParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const clientIds = parseFilterIdsParam(searchParams, POSTS_CLIENTS_PARAM);
  const projectIds = parseFilterIdsParam(searchParams, POSTS_PROJECTS_PARAM);
  const status = parsePostsStatusParam(searchParams);

  const changeAddress = (change) =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        change(next);
        return next;
      },
      { replace: true },
    );

  return {
    clientIds,
    projectIds,
    status,
    activeCount: clientIds.length + projectIds.length + (status === ALL_POST_STATUSES ? 0 : 1),
    setClientIds: (ids) => changeAddress((params) => setFilterIdsParam(params, POSTS_CLIENTS_PARAM, ids)),
    setProjectIds: (ids) => changeAddress((params) => setFilterIdsParam(params, POSTS_PROJECTS_PARAM, ids)),
    setStatus: (next) => changeAddress((params) => setPostsStatusParam(params, next)),
    clearFilters: () =>
      changeAddress((params) => {
        setFilterIdsParam(params, POSTS_CLIENTS_PARAM, []);
        setFilterIdsParam(params, POSTS_PROJECTS_PARAM, []);
        setPostsStatusParam(params, ALL_POST_STATUSES);
      }),
  };
}
