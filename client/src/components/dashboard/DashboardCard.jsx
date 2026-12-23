import { useId, useState } from "react";

import { DashboardCardHeading } from "@/components/dashboard/DashboardCardHeading";
import { LoadErrors } from "@/components/dashboard/LoadErrors";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Button } from "@/components/ui/button";

// A list on the Dashboard with its title, as high as the card next to it. It shows `limit` rows until "Show more".
// parts: what it loads, { name, query }. Without rows it shows `empty`, but never when a part did not load.
// link: on the right of the title. children: between the title and the rows
export function DashboardCard({ icon, title, count, link, parts, rows, limit = rows.length, renderRow, empty, children }) {
  const titleId = useId();
  const [isAllShown, setIsAllShown] = useState(false);
  const isLoading = parts.some(({ query }) => query.isLoading);
  const isIncomplete = parts.some(({ query }) => query.isError);
  const shownRows = isAllShown ? rows : rows.slice(0, limit);

  return (
    <section aria-labelledby={titleId} className="flex h-full min-w-0 flex-col rounded-xl border bg-card">
      <DashboardCardHeading id={titleId} icon={icon} title={title} count={isLoading ? null : count}>
        {link}
      </DashboardCardHeading>

      <LoadErrors parts={parts} />
      {isLoading ? null : children}

      {isLoading ? (
        <RowsSkeleton rows={4} className="px-4 sm:px-5" />
      ) : rows.length > 0 ? (
        <ul className="divide-y px-4 pb-1.5 sm:px-5">{shownRows.map(renderRow)}</ul>
      ) : isIncomplete ? null : (
        <div className="flex flex-1 items-center justify-center px-4 py-8 text-center text-muted-foreground sm:px-5">
          {empty}
        </div>
      )}

      {!isLoading && rows.length > limit ? (
        <div className="mt-auto border-t px-2 py-1.5 sm:px-3">
          <Button type="button" variant="ghost" size="sm" aria-expanded={isAllShown} onClick={() => setIsAllShown(!isAllShown)}>
            {isAllShown ? "Show less" : `Show ${rows.length - limit} more`}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
