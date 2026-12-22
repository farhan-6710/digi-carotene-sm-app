const ACTIVE_STATUS_FILTERS = ["all", "active", "inactive"];

const ACTIVE_STATUS_FILTER_LABELS = {
  all: "All clients",
  active: "Active",
  inactive: "Inactive",
};

const PROJECT_STATUS_FILTER_LABELS = {
  all: "All projects",
  active: "Active",
  inactive: "Inactive",
};

export const ACTIVE_STATUS_FILTER_OPTIONS = ACTIVE_STATUS_FILTERS.map(
  (filter) => ({
    value: filter,
    label: ACTIVE_STATUS_FILTER_LABELS[filter],
  }),
);

export const PROJECT_STATUS_FILTER_OPTIONS = ACTIVE_STATUS_FILTERS.map(
  (filter) => ({
    value: filter,
    label: PROJECT_STATUS_FILTER_LABELS[filter],
  }),
);
