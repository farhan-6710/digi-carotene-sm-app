// The quick choices of PeriodPicker. The value of a period is one of:
// { mode: "all" }, { mode: "period", period }, { mode: "month", year, month } or { mode: "range", from, to }
export const PERIOD_PRESETS = [
  { value: { mode: "all" }, label: "All" },
  { value: { mode: "period", period: "this_month" }, label: "This month" },
  { value: { mode: "period", period: "last_month" }, label: "Last month" },
  { value: { mode: "period", period: "last_3_months" }, label: "Last 3 months" },
];

export const DEFAULT_PERIOD = PERIOD_PRESETS[1].value;
