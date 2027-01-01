import { Badge } from "@/components/reui/badge";
import { Frame, FrameHeader, FramePanel, FrameTitle } from "@/components/reui/frame";

// A card for one part of a record, such as the subtasks of a task. count: a teal label after the title, such as "2 of 5 done".
// aside: what stands on the right of the title. Without children the card is only one low row, so an empty part takes
// little room: say in description what is missing
export function SectionCard({ title, count, description, aside, children }) {
  return (
    <section aria-label={title} className="min-w-0">
      <Frame>
        <FrameHeader className="min-h-12 flex-row items-center justify-between gap-3 py-2">
          <div className="min-w-0">
            <FrameTitle className="flex flex-wrap items-center gap-2">
              {title}
              {count ? <Badge variant="primary-light" className="tabular-nums">{count}</Badge> : null}
            </FrameTitle>
            {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
          </div>
          {aside}
        </FrameHeader>
        {children ? <FramePanel className="space-y-3">{children}</FramePanel> : null}
      </Frame>
    </section>
  );
}
