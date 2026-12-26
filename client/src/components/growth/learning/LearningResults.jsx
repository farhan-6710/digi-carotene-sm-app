import { useState } from "react";
import { AnimatePresence } from "framer-motion";

import { BenchmarkCard } from "@/components/growth/learning/BenchmarkCard";
import { BenchmarkFormSheet } from "@/components/growth/learning/BenchmarkFormSheet";
import { BenchmarkHistorySheet } from "@/components/growth/learning/BenchmarkHistorySheet";
import { LearningKpiCards } from "@/components/growth/learning/LearningKpiCards";
import { LearningPerformanceChart } from "@/components/growth/learning/LearningPerformanceChart";
import { LearningVerdictCard } from "@/components/growth/learning/LearningVerdictCard";
import { PendingBenchmarkNotice } from "@/components/growth/learning/PendingBenchmarkNotice";
import { FadeIn } from "@/components/shared/FadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { LEARNING_RANGE_OPTIONS } from "@/constants/growth/learning/learning";
import { useAuth } from "@/hooks/auth/useAuth";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// What is good and what is not in the chosen days, compared with what, then every number and its chart.
// item: { adAccountId, level, itemId }. An ad has no benchmarks of its own
export function LearningResults({ view, days, item, rangeDays, onRangeDaysChange, chartKpi, onChartKpiChange }) {
  const { teamRole } = useAuth();
  // "form", "history" or null
  const [openSheet, setOpenSheet] = useState(null);
  const canApprove = isAdminOrManagerRole(teamRole);
  const hasBenchmarks = item.level !== "ad";
  const { currencyCode, kpiKeys } = view;

  return (
    <>
      <FadeIn kind="heading" className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ViewSwitch label="Days" items={LEARNING_RANGE_OPTIONS} value={rangeDays} onChange={onRangeDaysChange} />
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
