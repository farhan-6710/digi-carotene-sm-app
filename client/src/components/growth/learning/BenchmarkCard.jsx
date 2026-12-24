import { NewBestNotice } from "@/components/growth/learning/NewBestNotice";
import { FadeIn } from "@/components/shared/FadeIn";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { LEARNING_MIN_HISTORY_DAYS } from "@/constants/growth/learning/learning";
import { benchmarkSourceText } from "@/utils/growth/learning/learningWords";
import { formatDay } from "@/utils/growth/learning/learningRange";

const USUAL_DAY_TEXT =
  "No benchmark is set, so the numbers are compared with a usual day: where most days of the whole history are, moved a little toward a better result.";

// What the numbers are compared with, where it comes from, and the buttons to change it.
// onEdit: undefined for an ad, which has no benchmarks of its own
export function BenchmarkCard({ view, item, canApprove, onEdit, onHistory }) {
  const { learningMode, benchmark } = view;

  return (
    <FadeIn as="section" className="space-y-3 raised-card p-4 sm:p-5">
      <h2 className="section-title">Compared with</h2>

      {benchmark ? (
        <>
          <p>{benchmarkSourceText(benchmark)}</p>
          {benchmark.reason ? <p className="text-muted-foreground wrap-anywhere">{benchmark.reason}</p> : null}
          <p className="text-xs text-muted-foreground">Benchmark since {formatDay(benchmark.created_at.slice(0, 10))}</p>
        </>
      ) : view.benchmarkIsDefault ? (
        <p>{USUAL_DAY_TEXT}</p>
      ) : (
        <p>
          {learningMode.daysOfData < LEARNING_MIN_HISTORY_DAYS
            ? `There is not enough history yet: ${learningMode.daysOfData} of ${LEARNING_MIN_HISTORY_DAYS} days.`
            : "There is nothing to compare with yet, because there were no results."}
          {onEdit ? " You can already type in a benchmark." : ""}
        </p>
      )}

      {benchmark?.needs_review ? (
        <StatusLabel label="Check this benchmark before you trust the comparison" needsYou={canApprove} />
      ) : null}

      {learningMode.newBest ? (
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
