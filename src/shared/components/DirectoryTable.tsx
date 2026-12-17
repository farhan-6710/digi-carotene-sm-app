import { cn } from "@/shared/lib/utils";
import { DirectoryPagination } from "@/shared/components/DirectoryPagination";
import { DirectoryTableEmpty } from "@/shared/components/DirectoryTableEmpty";
import { DirectoryTableHeader } from "@/shared/components/DirectoryTableHeader";
import { DirectoryTableTitleBar } from "@/shared/components/DirectoryTableTitleBar";
import { TableRowsSkeleton } from "@/shared/components/skeletons/TableRowsSkeleton";
import {
  DIRECTORY_TABLE_MIN_CONTENT_WIDTH_PX,
  DIRECTORY_TABLE_MIN_WIDTH_CLASS,
  DIRECTORY_TABLE_SCROLL_TRACK_CLASS,
  DIRECTORY_TABLE_TRACK_ALIGN_CLASS,
  TABLE_HORIZONTAL_SCROLL_CLASS,
} from "@/shared/constants/directoryTable";
import { useDirectoryTableRows } from "@/shared/hooks/useDirectoryTableRows";
import type { DirectoryTableProps } from "@/shared/types/directory";

/**
 * Shared directory listing table.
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
export function DirectoryTable({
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
}: DirectoryTableProps) {
  const paginationEnabled = paginated && !isLoading && !isEmpty;
  const { visibleChildren, page, pageCount, setPage, showPagination } =
    useDirectoryTableRows(children, paginationEnabled);

  const truncateHeaders = Boolean(contentMinWidthPx);

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <DirectoryTableTitleBar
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
            ? DIRECTORY_TABLE_SCROLL_TRACK_CLASS
            : DIRECTORY_TABLE_TRACK_ALIGN_CLASS,
        )}
      >
        <div
          className={DIRECTORY_TABLE_MIN_WIDTH_CLASS}
          style={
            contentMinWidthPx
              ? { minWidth: Math.max(contentMinWidthPx, DIRECTORY_TABLE_MIN_CONTENT_WIDTH_PX) }
              : undefined
          }
        >
          <DirectoryTableHeader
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
            <DirectoryTableEmpty message={emptyMessage} action={emptyAction} />
          ) : (
            <div className="divide-y divide-border/60">{visibleChildren}</div>
          )}
        </div>
      </div>

      {mobileContent ? <div className="md:hidden">{mobileContent}</div> : null}

      {footer || showPagination ? (
        <div className="flex justify-end border-t border-border px-4 py-2.5 sm:px-5">
          {footer ?? <DirectoryPagination page={page} pageCount={pageCount} onPageChange={setPage} />}
        </div>
      ) : null}
    </section>
  );
}
