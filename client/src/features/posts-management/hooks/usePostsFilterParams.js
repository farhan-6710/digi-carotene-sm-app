import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

import {
  POSTS_CLIENTS_PARAM,
  POSTS_PROJECTS_PARAM,
  parseFilterIdsParam,
  parsePostsStatusParam,
  setFilterIdsParam,
  setPostsStatusParam,
} from "@/features/posts-management/utils/postsManagementUrlParams";

export function usePostsFilterParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedClientIds = useMemo(
    () => parseFilterIdsParam(searchParams, POSTS_CLIENTS_PARAM),
    [searchParams],
  );

  const selectedProjectIds = useMemo(
    () => parseFilterIdsParam(searchParams, POSTS_PROJECTS_PARAM),
    [searchParams],
  );

  const statusFilter = useMemo(
    () => parsePostsStatusParam(searchParams),
    [searchParams],
  );

  const setSelectedClientIds = useCallback(
    (ids) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          setFilterIdsParam(next, POSTS_CLIENTS_PARAM, ids);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setSelectedProjectIds = useCallback(
    (ids) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          setFilterIdsParam(next, POSTS_PROJECTS_PARAM, ids);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setStatusFilter = useCallback(
    (status) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          setPostsStatusParam(next, status);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return {
    selectedClientIds,
    selectedProjectIds,
    statusFilter,
    setSelectedClientIds,
    setSelectedProjectIds,
    setStatusFilter,
  };
}
