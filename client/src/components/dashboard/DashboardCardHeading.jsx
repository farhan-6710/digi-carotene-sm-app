import { Badge } from "@/components/reui/badge";
import { FrameHeader } from "@/components/reui/frame";

// The header bar of a card on the Dashboard: icon, title, how many (count) and what stands on the right (children)
export function DashboardCardHeading({ id, icon: Icon, title, count, children }) {
  return (
    <FrameHeader className="min-h-12 flex-row flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
      <h2 id={id} className="flex min-w-0 items-center gap-2 section-title">
        <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        {title}
        {count ? <Badge className="tabular-nums">{count}</Badge> : null}
      </h2>
      {children}
    </FrameHeader>
  );
}
