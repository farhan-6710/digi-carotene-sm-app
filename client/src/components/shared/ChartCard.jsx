import { Frame, FrameDescription, FrameHeader, FramePanel, FrameTitle } from "@/components/reui/frame";
import { FadeIn } from "@/components/shared/FadeIn";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";

// A card around a chart: the title, a quiet line and `action` in the header bar, the chart in the panel.
// Without data it shows emptyMessage.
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
    <FadeIn as="section" className="grid min-w-0">
      <Frame>
        <FrameHeader className="flex-row flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <FrameTitle>{title}</FrameTitle>
            {description ? <FrameDescription>{description}</FrameDescription> : null}
          </div>
          {action}
        </FrameHeader>

        <FramePanel className="flex flex-col">
          <FadeInOnChange tab={contentOf} className="flex min-w-0 flex-1 flex-col">
            {isEmpty ? (
              <p className="flex min-h-50 flex-1 items-center justify-center text-center text-muted-foreground">{emptyMessage}</p>
            ) : (
              <div className="min-w-0 flex-1">{children}</div>
            )}
          </FadeInOnChange>
        </FramePanel>
      </Frame>
    </FadeIn>
  );
}
