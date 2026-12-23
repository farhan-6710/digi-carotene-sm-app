import { useId } from "react";

import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { cn } from "@/lib/utils";
import { FadeIn } from "@/components/shared/FadeIn";
import { TablePagination } from "@/components/shared/TablePagination";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { DataTableHeader } from "@/components/shared/DataTableHeader";
import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { TableRowsSkeleton } from "@/components/shared/TableRowsSkeleton";
import { TABLE_HORIZONTAL_SCROLL_CLASS, TABLE_MIN_WIDTH_PX } from "@/constants/shared/dataTable";
import { useDataTableRows } from "@/hooks/shared/useDataTableRows";
import { getPhoneTableStyles } from "@/utils/shared/phoneTableStyles";

// The table of every list page, with 30 rows on a page. On a phone each row becomes a small card, made from its columns;
// mobileContent replaces those cards. Without rows it shows emptyPicture (see Illustration), emptyMessage and emptyAction.
// contentMinWidthPx: for a wide table that scrolls sideways on a computer. onColumnMove: columns marked `reorderable` get
// a menu to move them. footer: another pager than its own.
// contentOf: what the rows are of, such as the period. They come in softly when it changes, when they are loaded and on
// another page. A row is one `grid` with a cell for every column
export function DataTable({
  title,
  description,
  gridClass,
  columns,
  isLoading,
  isEmpty,
  emptyPicture,
  emptyMessage,
  emptyAction,
  actions,
  children,
  gridStyle,
  paginated = true,
  contentMinWidthPx,
  onColumnMove,
  count,
  footer,
  mobileContent,
  contentOf,
}) {
  const paginationEnabled = paginated && !isLoading && !isEmpty;
  const { visibleChildren, page, pageCount, setPage, showPagination } =
    useDataTableRows(children, paginationEnabled);

  const tableId = useId();
  const tab = `${contentOf} ${page} ${isLoading}`;

  return (
    <FadeIn as="section" className="w-full min-w-0 overflow-hidden raised-card">
      <DataTableTitleBar
        title={title}
        description={description}
        actions={actions}
        count={count}
      />

      <style>{getPhoneTableStyles(tableId, columns)}</style>
      <div data-table={tableId} className={cn(TABLE_HORIZONTAL_SCROLL_CLASS, mobileContent && "hidden md:block")}>
        {/* The header and each row are separate grids. A long text must not make the columns of its own row wider */}
        <div
          className={cn("md:min-w-(--table-min-width) [&_.grid]:w-full", !contentMinWidthPx && "[&_.grid>*]:min-w-0")}
          style={{ "--table-min-width": `${Math.max(contentMinWidthPx ?? 0, TABLE_MIN_WIDTH_PX)}px` }}
        >
          <DataTableHeader
            columns={columns}
            gridClass={gridClass}
            gridStyle={gridStyle}
            isWide={Boolean(contentMinWidthPx)}
            onColumnMove={onColumnMove}
          />

          <TabFadeIn tab={tab}>
            {isLoading ? (
              <TableRowsSkeleton columns={columns} gridClass={gridClass} gridStyle={gridStyle} />
            ) : isEmpty ? (
              <DataTableEmpty picture={emptyPicture} message={emptyMessage} action={emptyAction} />
            ) : (
              <div className="divide-y divide-border/60">{visibleChildren}</div>
            )}
          </TabFadeIn>
        </div>
      </div>

      {mobileContent ? <TabFadeIn tab={tab} className="md:hidden">{mobileContent}</TabFadeIn> : null}

      {footer || showPagination ? (
        <div className="flex justify-end border-t border-border px-4 py-2.5 sm:px-5">
          {footer ?? <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />}
        </div>
      ) : null}
    </FadeIn>
  );
}
