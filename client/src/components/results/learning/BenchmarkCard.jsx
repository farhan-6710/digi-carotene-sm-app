import { NewBestNotice } from "@/components/results/learning/NewBestNotice";
import { FadeIn } from "@/components/shared/FadeIn";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { LEARNING_MIN_HISTORY_DAYS } from "@/constants/results/learning/learning";
import { formatDay } from "@/utils/results/learning/learningDays";
import { benchmarkSourceText } from "@/utils/results/learning/learningWords";

// What the numbers are compared with when no benchmark is set
function getNoBenchmarkText({ benchmarkIsDefault, daysOfData }, canEdit) {
  if (benchmarkIsDefault) return "No benchmark is set, so the numbers are compared with a usual good day so far.";
  const reason =
    daysOfData < LEARNING_MIN_HISTORY_DAYS
      ? `There is not enough history yet: ${daysOfData} of ${LEARNING_MIN_HISTORY_DAYS} days.`
      : "There is nothing to compare with yet, because there were no results.";
  return canEdit ? `${reason} You can already type in a benchmark.` : reason;
}

// Where the benchmark comes from, why it was set and since when
function BenchmarkFacts({ benchmark }) {
  return (
    <>
      <p>{benchmarkSourceText(benchmark)}</p>
      {benchmark.reason ? <p className="text-muted-foreground wrap-anywhere">{benchmark.reason}</p> : null}
      <p className="text-xs text-muted-foreground">Benchmark since {formatDay(benchmark.created_at.slice(0, 10))}</p>
    </>
  );
}

// What the numbers are compared with, where it comes from, and the buttons to change it.
// onEdit: undefined for an ad, which has no benchmarks of its own
export function BenchmarkCard({ view, item, canApprove, onEdit, onHistory }) {
  const { benchmark } = view;

  return (
    <FadeIn as="section" className="space-y-3 card-surface p-4 sm:p-5">
      <h2 className="section-title">Benchmark</h2>

      {benchmark ? (
        <BenchmarkFacts benchmark={benchmark} />
      ) : (
        <p>{getNoBenchmarkText(view, Boolean(onEdit))}</p>
      )}

      {benchmark?.needs_review ? (
        <StatusLabel label="Check this benchmark before you trust the comparison" needsYou={canApprove} />
      ) : null}

      {view.hasNewBest ? (
        <NewBestNotice benchmark={benchmark} {...item} canDismiss={canApprove} onReview={onEdit} />
      ) : null}

      {onEdit ? (
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Button type="button" size="sm" variant="outline" onClick={onEdit}>
            {benchmark ? "Edit benchmark" : "Set benchmark"}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={onHistory}>
            History
          </Button>
        </div>
      ) : null}
    </FadeIn>
  );
}
