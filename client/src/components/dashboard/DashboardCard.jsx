import { useId, useState } from "react";

import { LoadErrors } from "@/components/dashboard/LoadErrors";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Button } from "@/components/ui/button";

// A list on the Dashboard with its title. With a limit it shows that many rows until "Show all" is clicked.
// parts: what it loads, { name, query }. Without rows it shows `empty`, but never when a part did not load.
// children: more below the rows, such as the to-dos
export function DashboardCard({ title, parts, rows, limit, renderRow, empty, children }) {
  const titleId = useId();
  const [isAllShown, setIsAllShown] = useState(false);
  const isLoading = parts.some(({ query }) => query.isLoading);
  const isIncomplete = parts.some(({ query }) => query.isError);
  const shownRows = isAllShown ? rows : rows.slice(0, limit);

  return (
    <section aria-labelledby={titleId} className="overflow-hidden rounded-xl border bg-card">
      <h2 id={titleId} className="border-b px-4 py-3.5 section-title sm:px-5">
        {title}
      </h2>

      <LoadErrors parts={parts} />

      {isLoading ? (
        <RowsSkeleton rows={3} className="px-4 sm:px-5" />
      ) : rows.length > 0 ? (
        <ul className="divide-y">{shownRows.map(renderRow)}</ul>
      ) : isIncomplete ? null : (
        empty
      )}

      {!isLoading && rows.length > limit ? (
        <div className="border-t px-2 py-1.5 sm:px-3">
          <Button type="button" variant="ghost" size="sm" aria-expanded={isAllShown} onClick={() => setIsAllShown(!isAllShown)}>
            {isAllShown ? "Show less" : `Show all ${rows.length}`}
          </Button>
        </div>
      ) : null}

      {children}
    </section>
  );
}
