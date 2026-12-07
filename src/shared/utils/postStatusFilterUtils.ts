import type { StatusKey } from "@/features/posts-management/types/types";

export const POST_STATUS_FILTER_ALL = "All" as const;

export type PostStatusFilterTarget = StatusKey | typeof POST_STATUS_FILTER_ALL;

export type PostStatusFilterState = {
  showAll: boolean;
  statuses: StatusKey[];
};

export function getDefaultPostStatusFilterState(): PostStatusFilterState {
  return { showAll: true, statuses: [] };
}

export function togglePostStatusFilter(
  current: PostStatusFilterState,
  target: PostStatusFilterTarget,
): PostStatusFilterState {
  if (target === POST_STATUS_FILTER_ALL) {
    return getDefaultPostStatusFilterState();
  }

  if (current.showAll) {
    return { showAll: false, statuses: [target] };
  }

  if (current.statuses.includes(target)) {
    const nextStatuses = current.statuses.filter((entry) => entry !== target);
    if (nextStatuses.length === 0) {
      return getDefaultPostStatusFilterState();
    }

    return { showAll: false, statuses: nextStatuses };
  }

  return { showAll: false, statuses: [...current.statuses, target] };
}

export function resolveStatusesForFetch(
  state: PostStatusFilterState,
): StatusKey[] | null {
  if (state.showAll) {
    return null;
  }

  return state.statuses;
}
