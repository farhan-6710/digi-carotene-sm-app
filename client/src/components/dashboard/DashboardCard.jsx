import { useId } from "react";

import { DashboardCardHeading } from "@/components/dashboard/DashboardCardHeading";
import { DashboardEmpty } from "@/components/dashboard/DashboardEmpty";
import { LoadErrors } from "@/components/dashboard/LoadErrors";
import { Frame, FramePanel } from "@/components/reui/frame";
import { FadeIn } from "@/components/shared/FadeIn";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { DASHBOARD_PAGE_SIZE } from "@/constants/dashboard/dashboard";

// The panel below the header bar: a skeleton, then the rows, or the small picture when there are none
function DashboardCardContent({ isLoading, isIncomplete, rows, resetKey, renderRow, emptyPicture, empty }) {
  if (isLoading) return <RowsSkeleton rows={3} className="px-card" />;

  if (rows.length > 0) {
    return (
      <FadeInOnChange tab={resetKey}>
        <PagedList
          className="divide-y *:px-card"
          rows={rows}
          renderRow={renderRow}
          resetKey={resetKey}
          pageSize={DASHBOARD_PAGE_SIZE}
        />
      </FadeInOnChange>
    );
  }

  // A part did not load, so nobody knows whether there is nothing
  if (isIncomplete) return null;
  return <DashboardEmpty picture={emptyPicture}>{empty}</DashboardEmpty>;
}

// A list on the Dashboard: a header bar with its title, and a panel with five rows on a page. The rows reach both edges.
// parts: what it loads, { name, query }. Without rows it shows emptyPicture and `empty`, but never when a part did not load.
// resetKey: see PagedList. link: on the right of the title. footer: a quiet line below the rows
export function DashboardCard({ icon, title, count, link, parts, rows, resetKey, renderRow, emptyPicture, empty, footer }) {
  const titleId = useId();
  const isLoading = parts.some(({ query }) => query.isLoading);
  const isIncomplete = parts.some(({ query }) => query.isError);

  return (
    <FadeIn as="section" aria-labelledby={titleId} className="min-w-0">
      <Frame>
        <DashboardCardHeading id={titleId} icon={icon} title={title} count={isLoading ? null : count}>
          {link}
        </DashboardCardHeading>

        <FramePanel className="p-0">
          <LoadErrors parts={parts} />
          <DashboardCardContent
            isLoading={isLoading}
            isIncomplete={isIncomplete}
            rows={rows}
            resetKey={resetKey}
            renderRow={renderRow}
            emptyPicture={emptyPicture}
            empty={empty}
          />
          {footer && !isLoading && rows.length > 0 ? (
            <p className="border-t px-card py-2 text-xs text-muted-foreground">{footer}</p>
          ) : null}
        </FramePanel>
      </Frame>
    </FadeIn>
  );
}
