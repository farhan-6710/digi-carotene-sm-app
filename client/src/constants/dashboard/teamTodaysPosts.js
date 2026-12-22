const TODAY_POST_STATUS_SORT_ORDER = {
  editing: 0,
  sent_for_approval: 1,
  changes_suggested: 2,
  approved: 3,
  scheduled: 4,
  posted: 5,
};

export function getTodayPostStatusSortOrder(status) {
  return TODAY_POST_STATUS_SORT_ORDER[status];
}
