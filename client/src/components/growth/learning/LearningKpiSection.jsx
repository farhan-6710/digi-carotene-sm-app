import { LearningKpiCards } from "@/components/growth/learning/LearningKpiCards";
import { LearningPerformanceChart } from "@/components/growth/learning/LearningPerformanceChart";
import { LearningRangeBar } from "@/components/growth/learning/LearningRangeBar";

/** Range bar, KPI cards and the performance chart shared by the learning pages. */
export function LearningKpiSection({
  view,
  rangeDays,
  onRangeDaysChange,
  chartKpi,
  onChartKpiChange,
}) {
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
