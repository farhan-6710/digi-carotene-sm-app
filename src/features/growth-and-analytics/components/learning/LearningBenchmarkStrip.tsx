import { LEARNING_MIN_HISTORY_DAYS } from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import type { LearningBenchmarkStripProps } from "@/features/growth-and-analytics/types/learningComponents";
import { benchmarkSummary } from "@/features/growth-and-analytics/utils/learning/campaignChangeFormat";
import { kpiLabel } from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import { Button } from "@/shared/ui/button";

export function LearningBenchmarkStrip({
  view,
  canApprove,
  onEdit,
  onHistory,
  onApprove,
  onReject,
  onDismissNewBest,
}: LearningBenchmarkStripProps) {
  const { learningMode, benchmark, pendingBenchmark, kpiConfig } = view;
  const collecting = learningMode.state === "collecting";
  const usingDefault = !benchmark && view.benchmarkIsDefault;

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-semibold text-foreground">Benchmark</h3>
          <p className="text-sm text-muted-foreground">
            {usingDefault
              ? `Default · full history · Primary ${kpiLabel(kpiConfig.primaryKpi)}`
              : collecting
                ? `Collecting history · ${learningMode.daysOfData} / ${LEARNING_MIN_HISTORY_DAYS} days`
                : `${benchmarkSummary(view.benchmark)} · Primary ${kpiLabel(kpiConfig.primaryKpi)}`}
          </p>
          {benchmark?.needsReview ? (
            <p className="text-sm text-destructive">Needs review before trusting gaps.</p>
          ) : null}
          {pendingBenchmark ? (
            <p className="text-sm text-amber-700 dark:text-amber-300">
              A new benchmark is waiting for approval.
            </p>
          ) : null}
        </div>
        {onEdit ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" className="rounded-full" onClick={onEdit}>
              {benchmark ? "Edit benchmark" : "Set benchmark"}
            </Button>
            {onHistory ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-full"
                onClick={onHistory}
              >
                History
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {usingDefault ? (
        <p className="text-sm text-muted-foreground">
          Default benchmark from all stored days, based on where daily results sit
          most, nudged a little toward a better result. Day filters do not move it.
        </p>
      ) : collecting ? (
        <p className="text-sm text-muted-foreground">
          Learning needs more daily metrics before auto-benchmarks. You can still set a
          manual target now.
        </p>
      ) : null}

      {learningMode.newBest ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
          <p className="text-sm text-foreground">
            New best — this campaign beat its benchmark for 7 days.
          </p>
          <div className="flex gap-2">
            {onEdit ? (
              <Button type="button" size="sm" className="rounded-full" onClick={onEdit}>
                Review
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="rounded-full"
              onClick={onDismissNewBest}
            >
              Dismiss
            </Button>
          </div>
        </div>
      ) : null}

      {pendingBenchmark && canApprove ? (
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" className="rounded-full" onClick={onApprove}>
            Approve pending
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-full"
            onClick={onReject}
          >
            Reject
          </Button>
        </div>
      ) : null}
    </div>
  );
}
