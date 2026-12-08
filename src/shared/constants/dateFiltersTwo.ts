export const DATE_FILTERS_TWO_PERIODS = [
  { id: "this_month", label: "This Month" },
  { id: "last_month", label: "Last Month" },
  { id: "last_3_months", label: "Last 3 Months" },
] as const;

/** "All" plus the quick periods, in the order the date filter bar shows them. */
export const DATE_FILTERS_TWO_ALL = "all";
export const DATE_FILTERS_TWO_OPTIONS = [{ id: DATE_FILTERS_TWO_ALL, label: "All" }, ...DATE_FILTERS_TWO_PERIODS];

export type DateFiltersTwoPeriodId =
  (typeof DATE_FILTERS_TWO_PERIODS)[number]["id"];

export const DEFAULT_DATE_FILTERS_TWO_FILTER = {
  mode: "period",
  period: "this_month",
} as const;
