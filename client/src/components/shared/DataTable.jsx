import { cn } from "@/lib/utils";
import { TablePagination } from "@/components/shared/TablePagination";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { DataTableHeader } from "@/components/shared/DataTableHeader";
import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { TableRowsSkeleton } from "@/components/shared/TableRowsSkeleton";
import {
  DATA_TABLE_MIN_CONTENT_WIDTH_PX,
  DATA_TABLE_MIN_WIDTH_CLASS,
  DATA_TABLE_SCROLL_TRACK_CLASS,
  DATA_TABLE_TRACK_ALIGN_CLASS,
  TABLE_HORIZONTAL_SCROLL_CLASS,
} from "@/constants/shared/dataTable";
import { useDataTableRows } from "@/hooks/shared/useDataTableRows";

/**
 * Shared table for every list page.
 * Track align class keeps header + body column widths in sync when cell
 * content length differs (default grid min-width:auto otherwise blows tracks).
 *
 * By default rows are paginated (30 per page): full lists still load in the
 * page/hook, but only the current page renders with shadcn Pagination.
 *
 * Optional: `contentMinWidthPx` for wide/scrollable columns; `onColumnMove`
 * + `column.reorderable` for accessible column reorder menu; `count` badge,
 * custom `footer` (own pager) and `mobileContent` (cards below md).
 *
 * Rows pad with `px-4 py-3 sm:px-5` so they line up with the header row.
 */
export function DataTable({
  title,
  description,
  gridClass,
  columns,
  isLoading,
  isEmpty,
  emptyMessage,
  emptyAction,
  headerAside,
  filters,
  children,
  divided = false,
  gridStyle,
  paginated = true,
  contentMinWidthPx,
  onColumnMove,
  count,
  footer,
  mobileContent,
}) {
  const paginationEnabled = paginated && !isLoading && !isEmpty;
  const { visibleChildren, page, pageCount, setPage, showPagination } =
    useDataTableRows(children, paginationEnabled);

  const truncateHeaders = Boolean(contentMinWidthPx);

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <DataTableTitleBar
        title={title}
        description={description}
        headerAside={headerAside}
        filters={filters}
        count={count}
      />

      <div
        className={cn(
          TABLE_HORIZONTAL_SCROLL_CLASS,
          mobileContent && "hidden md:block",
          contentMinWidthPx
            ? DATA_TABLE_SCROLL_TRACK_CLASS
            : DATA_TABLE_TRACK_ALIGN_CLASS,
        )}
      >
        <div
          className={DATA_TABLE_MIN_WIDTH_CLASS}
          style={
            contentMinWidthPx
              ? { minWidth: Math.max(contentMinWidthPx, DATA_TABLE_MIN_CONTENT_WIDTH_PX) }
              : undefined
          }
        >
          <DataTableHeader
            columns={columns}
            gridClass={gridClass}
            gridStyle={gridStyle}
            divided={divided}
            isWide={truncateHeaders}
            onColumnMove={onColumnMove}
          />

          {isLoading ? (
            <TableRowsSkeleton columns={columns} gridClass={gridClass} gridStyle={gridStyle} />
          ) : isEmpty ? (
            <DataTableEmpty message={emptyMessage} action={emptyAction} />
          ) : (
            <div className="divide-y divide-border/60">{visibleChildren}</div>
          )}
        </div>
      </div>

      {mobileContent ? <div className="md:hidden">{mobileContent}</div> : null}

      {footer || showPagination ? (
        <div className="flex justify-end border-t border-border px-4 py-2.5 sm:px-5">
          {footer ?? <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />}
        </div>
      ) : null}
    </section>
  );
}
