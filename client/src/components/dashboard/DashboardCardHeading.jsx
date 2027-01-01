import { Badge } from "@/components/reui/badge";
import { FrameHeader } from "@/components/reui/frame";

// The header bar of a card on the Dashboard: icon, title, how many (count) and what stands on the right (children)
export function DashboardCardHeading({ id, icon: Icon, title, count, children }) {
  return (
    <FrameHeader className="min-h-12 flex-row flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
      <h2 id={id} className="flex min-w-0 items-center gap-2 section-title">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        {title}
        {count ? <Badge variant="primary-light" className="tabular-nums">{count}</Badge> : null}
      </h2>
      {children}
    </FrameHeader>
  );
}
