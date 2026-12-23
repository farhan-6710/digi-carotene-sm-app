import { useId } from "react";

import { LoadErrors } from "@/components/dashboard/LoadErrors";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";

// A list on the Dashboard with its title. pageSize: how many rows it shows on a page.
// parts: what it loads, { name, query }. Without rows it shows `empty`, but never when a part did not load.
// children: more below the rows, such as the to-dos
export function DashboardCard({ title, parts, rows, pageSize, renderRow, empty, children }) {
  const titleId = useId();
  const isLoading = parts.some(({ query }) => query.isLoading);
  const isIncomplete = parts.some(({ query }) => query.isError);

  return (
    <section aria-labelledby={titleId} className="overflow-hidden rounded-xl border bg-card">
      <h2 id={titleId} className="border-b px-4 py-3.5 section-title sm:px-5">
        {title}
      </h2>

      <LoadErrors parts={parts} />

      {isLoading ? (
        <RowsSkeleton rows={3} className="px-4 sm:px-5" />
      ) : rows.length > 0 ? (
        <PagedList rows={rows} renderRow={renderRow} pageSize={pageSize} />
      ) : isIncomplete ? null : (
        empty
      )}

      {children}
    </section>
  );
}
