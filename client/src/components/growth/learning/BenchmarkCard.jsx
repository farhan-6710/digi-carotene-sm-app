import { BenchmarkReviewButtons } from "@/components/growth/learning/BenchmarkReviewButtons";
import { NewBestNotice } from "@/components/growth/learning/NewBestNotice";
import { LEARNING_MIN_HISTORY_DAYS } from "@/constants/growth/learning/campaignLearning";
import { benchmarkSummary } from "@/utils/growth/learning/benchmarkSummary";
import { kpiLabel } from "@/utils/growth/learning/defaultCampaignKpis";
import { Button } from "@/components/ui/button";

// The benchmark in use, and what the user can do with it.
// onEdit: undefined for an ad, which has no benchmarks of its own
export function BenchmarkCard({ view, adAccountId, level, itemId, canApprove, onEdit, onHistory }) {
  const { learningMode, benchmark, pendingBenchmark } = view;
  const collecting = learningMode.state === "collecting";
  const usingDefault = view.benchmarkIsDefault;
  const primaryLabel = kpiLabel(view.kpiConfig.primary_kpi);

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-semibold text-foreground">Benchmark</h3>
          <p className="text-sm text-muted-foreground">
            {usingDefault
              ? `Default · full history · Primary ${primaryLabel}`
              : collecting
                ? `Collecting history · ${learningMode.daysOfData} / ${LEARNING_MIN_HISTORY_DAYS} days`
                : `${benchmarkSummary(benchmark)} · Primary ${primaryLabel}`}
          </p>
          {benchmark?.needs_review ? (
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
            <Button type="button" size="sm" onClick={onEdit}>
              {benchmark ? "Edit benchmark" : "Set benchmark"}
            </Button>
            <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={onHistory}>
              History
            </Button>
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
        <NewBestNotice
          benchmark={benchmark}
          adAccountId={adAccountId}
          level={level}
          itemId={itemId}
          canDismiss={canApprove}
          onReview={onEdit}
        />
      ) : null}

      {pendingBenchmark && canApprove ? (
        <BenchmarkReviewButtons
          benchmark={pendingBenchmark}
          adAccountId={adAccountId}
          level={level}
          itemId={itemId}
        />
      ) : null}
    </div>
  );
}
