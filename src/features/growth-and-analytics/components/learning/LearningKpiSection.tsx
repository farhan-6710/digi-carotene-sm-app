import { LearningKpiCards } from "@/features/growth-and-analytics/components/learning/LearningKpiCards";
import { LearningPerformanceChart } from "@/features/growth-and-analytics/components/learning/LearningPerformanceChart";
import { LearningRangeBar } from "@/features/growth-and-analytics/components/learning/LearningRangeBar";
import type { LearningKpiSectionProps } from "@/features/growth-and-analytics/types/learningComponents";

/** Range bar, KPI cards and the performance chart shared by the learning pages. */
export function LearningKpiSection({
  view,
  rangeDays,
  onRangeDaysChange,
  chartKpi,
  onChartKpiChange,
}: LearningKpiSectionProps) {
  return (
    <>
      <LearningRangeBar
        rangeNote={view.rangeNote}
        rangeDays={rangeDays}
        onRangeDaysChange={onRangeDaysChange}
      />

      <LearningKpiCards
        kpis={view.kpis}
        currencyCode={view.currencyCode}
        selectedKey={chartKpi}
        onSelect={onChartKpiChange}
      />

      <LearningPerformanceChart
        points={view.chartPoints}
        chartKpi={chartKpi}
        benchmark={view.benchmark}
        fallbackValues={view.benchmarkIsDefault ? view.displayBenchmarkValues : null}
        currencyCode={view.currencyCode}
      />
    </>
  );
}
