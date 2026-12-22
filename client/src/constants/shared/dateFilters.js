const DATE_FILTERS_PERIODS = [
  { id: "this_month", label: "This Month" },
  { id: "last_month", label: "Last Month" },
  { id: "last_3_months", label: "Last 3 Months" },
];

/** "All" plus the quick periods, in the order the date filter bar shows them. */
export const DATE_FILTERS_ALL = "all";
export const DATE_FILTERS_OPTIONS = [{ id: DATE_FILTERS_ALL, label: "All" }, ...DATE_FILTERS_PERIODS];

export const DEFAULT_DATE_FILTER = {
  mode: "period",
  period: "this_month",
};
