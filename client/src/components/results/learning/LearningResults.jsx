import { useState } from "react";
import { AnimatePresence } from "framer-motion";

import { BenchmarkCard } from "@/components/results/learning/BenchmarkCard";
import { BenchmarkFormSheet } from "@/components/results/learning/BenchmarkFormSheet";
import { BenchmarkHistorySheet } from "@/components/results/learning/BenchmarkHistorySheet";
import { LearningKpiCards } from "@/components/results/learning/LearningKpiCards";
import { LearningPerformanceChart } from "@/components/results/learning/LearningPerformanceChart";
import { LearningVerdictCard } from "@/components/results/learning/LearningVerdictCard";
import { PendingBenchmarkNotice } from "@/components/results/learning/PendingBenchmarkNotice";
import { FadeIn } from "@/components/shared/FadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { LEARNING_RANGE_OPTIONS } from "@/constants/results/learning/learning";
import { usePermission } from "@/hooks/shared/usePermission";

// What is good and what is not in the chosen days, compared with what, then every number and its chart.
// item: { adAccountId, level, itemId }. An ad has no benchmarks of its own
export function LearningResults({ view, days, item, rangeDays, onRangeDaysChange, chartKpi, onChartKpiChange }) {
  // "form", "history" or null
  const [openSheet, setOpenSheet] = useState(null);
  const canApprove = usePermission().can("results.update");
  const hasBenchmarks = item.level !== "ad";
  const { currencyCode, kpiKeys } = view;

  return (
    <>
      <FadeIn kind="heading" className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ViewSwitch label="Period" items={LEARNING_RANGE_OPTIONS} value={rangeDays} onChange={onRangeDaysChange} />
        <p className="text-sm text-muted-foreground">{view.rangeNote}</p>
      </FadeIn>

      {view.pendingBenchmark ? (
        <PendingBenchmarkNotice
          benchmark={view.pendingBenchmark}
          kpiKeys={kpiKeys}
          currencyCode={currencyCode}
          canApprove={canApprove}
          item={item}
        />
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <LearningVerdictCard view={view} />
        <BenchmarkCard
          view={view}
          item={item}
          canApprove={canApprove}
          onEdit={hasBenchmarks ? () => setOpenSheet("form") : undefined}
          onHistory={() => setOpenSheet("history")}
        />
      </div>

      <LearningKpiCards view={view} selectedKey={chartKpi} onSelect={onChartKpiChange} />
      <LearningPerformanceChart
        points={view.chartPoints}
        chartKpi={chartKpi}
        benchmark={view.benchmark}
        fallbackValues={view.benchmarkIsDefault ? view.displayBenchmarkValues : null}
      />

      <AnimatePresence>
        {openSheet === "form" ? (
          <BenchmarkFormSheet key="form" view={view} days={days} item={item} onClose={() => setOpenSheet(null)} />
        ) : null}
        {openSheet === "history" ? (
          <BenchmarkHistorySheet key="history" item={item} kpiKeys={kpiKeys} currencyCode={currencyCode} onClose={() => setOpenSheet(null)} />
        ) : null}
      </AnimatePresence>
    </>
  );
}
