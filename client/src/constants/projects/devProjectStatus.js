export const DEV_PROJECT_STATUSES = [
  "active",
  "inactive",
  "completed",
];

export const DEV_PROJECT_STATUS_LABELS = {
  active: "Active",
  inactive: "Inactive",
  completed: "Completed",
};

export const DEV_PROJECT_STATUS_OPTIONS = DEV_PROJECT_STATUSES.map((status) => ({
  value: status,
  label: DEV_PROJECT_STATUS_LABELS[status],
}));

const DEV_PROJECT_STATUS_FILTERS = [
  "all",
  "active",
  "inactive",
  "completed",
];

export const DEV_PROJECT_STATUS_FILTER_OPTIONS =
  DEV_PROJECT_STATUS_FILTERS.map((filter) => ({
    value: filter,
    label:
      filter === "all"
        ? "All projects"
        : DEV_PROJECT_STATUS_LABELS[filter],
  }));
