import { useId } from "react";

import { DashboardCardHeading } from "@/components/dashboard/DashboardCardHeading";
import { LoadErrors } from "@/components/dashboard/LoadErrors";
import { FadeIn } from "@/components/shared/FadeIn";
import { Illustration } from "@/components/shared/Illustration";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { DASHBOARD_PAGE_SIZE } from "@/constants/dashboard/dashboard";

// Below the title: a skeleton, then the rows, or the picture when there are none
function DashboardCardContent({ isLoading, isIncomplete, rows, resetKey, renderRow, emptyPicture, empty }) {
  if (isLoading) return <RowsSkeleton rows={4} className="px-4 sm:px-5" />;

  if (rows.length > 0) {
    return (
      <FadeInOnChange tab={resetKey} className="flex flex-1 flex-col">
        <PagedList
          className="flex-1 divide-y px-4 pb-1.5 sm:px-5"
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

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-8 text-center text-muted-foreground sm:px-5">
      <Illustration name={emptyPicture} />
      {empty}
    </div>
  );
}

// A list on the Dashboard with its title, as high as the card next to it, with five rows on a page.
// parts: what it loads, { name, query }. Without rows it shows emptyPicture and `empty`, but never when a part did not load.
// resetKey: see PagedList. link: on the right of the title. children: between the title and the rows
export function DashboardCard({ icon, title, count, link, parts, rows, resetKey, renderRow, emptyPicture, empty, children }) {
  const titleId = useId();
  const isLoading = parts.some(({ query }) => query.isLoading);
  const isIncomplete = parts.some(({ query }) => query.isError);

  return (
    <FadeIn as="section" aria-labelledby={titleId} className="flex h-full min-w-0 flex-col card-surface">
      <DashboardCardHeading id={titleId} icon={icon} title={title} count={isLoading ? null : count}>
        {link}
      </DashboardCardHeading>

      <LoadErrors parts={parts} />
      {isLoading ? null : children}

      <DashboardCardContent
        isLoading={isLoading}
        isIncomplete={isIncomplete}
        rows={rows}
        resetKey={resetKey}
        renderRow={renderRow}
        emptyPicture={emptyPicture}
        empty={empty}
      />
    </FadeIn>
  );
}
