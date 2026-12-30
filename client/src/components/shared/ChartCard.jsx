import { FadeIn } from "@/components/shared/FadeIn";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";

// A card with a title around a chart. Without data it shows emptyMessage.
// contentOf: what the chart is of, such as the chosen number. It comes in softly when that changes
export function ChartCard({
  title,
  description,
  action,
  isEmpty = false,
  emptyMessage = "No data available yet.",
  contentOf,
  children,
}) {
  return (
    <FadeIn className="flex min-w-0 flex-col raised-card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="section-title">{title}</h2>
          {description ? (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>

      <FadeInOnChange tab={contentOf} className="flex flex-1 flex-col">
        {isEmpty ? (
          <div className="flex min-h-[200px] flex-1 items-center justify-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ) : (
          <div className="flex-1">{children}</div>
        )}
      </FadeInOnChange>
    </FadeIn>
  );
}
