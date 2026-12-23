import { useSearchParams } from "react-router";

import {
  POSTS_CLIENTS_PARAM,
  POSTS_PROJECTS_PARAM,
  parseFilterIdsParam,
  parsePostsStatusParam,
  setFilterIdsParam,
  setPostsStatusParam,
} from "@/utils/posts/postsManagementUrlParams";

// The client, project and status filters of the calendar and the day page. They are in the address, so a link keeps them
export function usePostsFilterParams() {
  const [searchParams, setSearchParams] = useSearchParams();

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
    selectedClientIds: parseFilterIdsParam(searchParams, POSTS_CLIENTS_PARAM),
    selectedProjectIds: parseFilterIdsParam(searchParams, POSTS_PROJECTS_PARAM),
    statusFilter: parsePostsStatusParam(searchParams),
    setSelectedClientIds: (ids) => changeAddress((params) => setFilterIdsParam(params, POSTS_CLIENTS_PARAM, ids)),
    setSelectedProjectIds: (ids) => changeAddress((params) => setFilterIdsParam(params, POSTS_PROJECTS_PARAM, ids)),
    setStatusFilter: (status) => changeAddress((params) => setPostsStatusParam(params, status)),
  };
}
