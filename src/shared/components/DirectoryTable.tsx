import { cn } from "@/shared/lib/utils";
import { DirectoryPagination } from "@/shared/components/DirectoryPagination";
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
 * + `column.reorderable` for accessible column reorder menu.
 */
export function DirectoryTable({
  title,
  description,
  gridClass,
  columns,
  isLoading,
  isEmpty,
  emptyMessage,
  headerAside,
  filters,
  children,
  divided = false,
  gridStyle,
  paginated = true,
  contentMinWidthPx,
  onColumnMove,
}: DirectoryTableProps) {
  const paginationEnabled = paginated && !isLoading && !isEmpty;
  const { visibleChildren, page, pageCount, setPage, showPagination } =
    useDirectoryTableRows(children, paginationEnabled);

  const truncateHeaders = Boolean(contentMinWidthPx);

  return (
    <div className="w-full min-w-0 rounded-2xl border border-border bg-card shadow-sm">
      <DirectoryTableTitleBar
        title={title}
        description={description}
        headerAside={headerAside}
        filters={filters}
      />

      <div
        className={cn(
          TABLE_HORIZONTAL_SCROLL_CLASS,
          "border-t border-border",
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
            <div className="px-6 py-10 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </div>
          ) : (
            <div className="divide-y divide-border">{visibleChildren}</div>
          )}
        </div>
      </div>

      {showPagination ? (
        <div className="border-t border-border px-6 py-3">
          <DirectoryPagination
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </div>
      ) : null}
    </div>
  );
}
