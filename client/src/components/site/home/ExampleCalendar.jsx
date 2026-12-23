import { StatusLabel } from "@/components/shared/StatusLabel";
import { EXAMPLE_LEGEND, EXAMPLE_POST, EXAMPLE_POSTS } from "@/constants/site/exampleCalendar";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const DAYS = Array.from({ length: 28 }, (_, index) => index + 1);

// A month as clients see it in their portal: the days with posts, and one post below. It is a picture with invented
// posts, so it says "Example" and has no buttons
export function ExampleCalendar() {
  return (
    <div role="img" aria-label="Example of a content calendar with posts on several days of a month" className="mx-6 raised-card p-4 shadow-floating sm:mx-10 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="section-title">Content calendar</span>
        <span className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">Example</span>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className="pb-1 text-muted-foreground">
            {weekday}
          </span>
        ))}
        {DAYS.map((day) => (
          <span
            key={day}
            className={cn(
              "flex h-9.5 flex-col items-center justify-center gap-1 rounded-md",
              day === EXAMPLE_POST.day && "bg-secondary font-semibold text-secondary-foreground",
            )}
          >
            {day}
            <span className={cn("size-1.5 rounded-full", EXAMPLE_POSTS[day])} />
          </span>
        ))}
      </div>

      <div className="mt-3 space-y-1.5 rounded-lg border bg-background p-3">
        <p className="font-semibold">{EXAMPLE_POST.title}</p>
        <p className="text-xs text-muted-foreground">{EXAMPLE_POST.details}</p>
        <StatusLabel label="Scheduled" steps={4} done={3} />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {EXAMPLE_LEGEND.map(({ label, dotClass }) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={cn("size-1.5 rounded-full", dotClass)} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
