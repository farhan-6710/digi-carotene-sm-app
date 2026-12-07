import type { CampaignKpiKey } from "@/features/growth-and-analytics/types/benchmarks";
import type { ChartConfig } from "@/shared/ui/chart";

export const learningChartConfig: ChartConfig = {
  value: { label: "Actual", color: "var(--chart-1)" },
  benchmark: { label: "Benchmark", color: "var(--muted-foreground)" },
};

export const LEARNING_RATIO_KPI_KEYS = new Set<CampaignKpiKey>([
  "ctr",
  "conversion_rate",
  "search_impression_share",
]);
