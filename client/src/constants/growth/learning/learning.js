// The fixed numbers and options of the learning tabs

export const LEARNING_MIN_HISTORY_DAYS = 21;
export const LEARNING_STALE_SYNC_HOURS = 24;
export const LEARNING_NEW_BEST_GAP = 0.05;
export const LEARNING_NEW_BEST_DAYS = 7;

export const BENCHMARK_WINDOW_DAYS = [7, 14];
export const BENCHMARK_LOOKBACK_DAYS = [30, 60, 90, 180];
export const BENCHMARK_DEFAULT_WINDOW_DAYS = 7;
export const BENCHMARK_DEFAULT_LOOKBACK_DAYS = 90;
export const BENCHMARK_DEFAULT_MIN_RESULTS = 10;
export const BENCHMARK_DEFAULT_METHOD = "top3";

// One real day is enough. Short ad sets and ads still get a default
export const IDEAL_BENCHMARK_MIN_DAYS = 1;
// Share of days in the tightest cluster ("where the chart sits")
export const IDEAL_BENCHMARK_DENSE_SHARE = 0.5;
// Nudge that cluster slightly toward a better result
export const IDEAL_BENCHMARK_NUDGE = 0.08;

// Gap status thresholds (PDF §7.5)
export const GAP_ON_TRACK_MIN = -0.1;
export const GAP_BELOW_MIN = -0.25;

export const LEARNING_RATIO_KPI_KEYS = new Set([
  "ctr",
  "conversion_rate",
  "search_impression_share",
]);

export const BENCHMARK_MODE_OPTIONS = [
  { id: "auto", label: "Auto" },
  { id: "manual", label: "Manual" },
  { id: "client_target", label: "Client target" },
];

// One line below the choice of the mode
export const BENCHMARK_MODE_TEXT = {
  auto: "Worked out from the best periods of its own history.",
  manual: "You type in what the numbers should be.",
  client_target: "What you agreed with the client.",
};

export const BENCHMARK_METHOD_OPTIONS = [
  { value: "top3", label: "Average of the 3 best periods" },
  { value: "best", label: "The single best period" },
  { value: "p80", label: "A level it beat in 1 of 5 periods" },
];

export const BENCHMARK_STATUS_LABELS = {
  active: "In use",
  pending: "Waiting for approval",
  rejected: "Rejected",
  superseded: "Replaced",
};

// Range buttons on the learning pages (days counted back from the newest stored day)
export const LEARNING_RANGE_OPTIONS = [
  { id: 7, label: "7 days" },
  { id: 14, label: "14 days" },
  { id: 30, label: "30 days" },
];

export const learningChartConfig = {
  value: { label: "Actual", color: "var(--chart-1)" },
  benchmark: { label: "Benchmark", color: "var(--muted-foreground)" },
};
