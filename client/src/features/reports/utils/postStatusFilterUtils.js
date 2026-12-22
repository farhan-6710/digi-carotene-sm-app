export const POST_STATUS_FILTER_ALL = "All";

function getDefaultPostStatusFilterState() {
  return { showAll: true, statuses: [] };
}

export function togglePostStatusFilter(current, target) {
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

export function resolveStatusesForFetch(state) {
  if (state.showAll) {
    return null;
  }

  return state.statuses;
}
