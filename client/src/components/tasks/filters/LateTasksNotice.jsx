import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/ui/button";

// Says that the chosen dates hide late tasks, with a way to see them. Nothing when none is hidden
export function LateTasksNotice({ count, onShowAllDates }) {
  return (
    // Stays while the notice comes and goes with the filters, so it comes in only once
    <FadeIn className="empty:hidden">
      {count > 0 ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 card-surface px-4 py-2 sm:px-5">
          <p>
            <span className="font-semibold text-destructive">{count === 1 ? "1 late task" : `${count} late tasks`}</span>
            {count === 1 ? " is" : " are"} due outside these dates.
          </p>
          <Button type="button" variant="outline" size="sm" onClick={onShowAllDates}>
            Show all dates
          </Button>
        </div>
      ) : null}
    </FadeIn>
  );
}
