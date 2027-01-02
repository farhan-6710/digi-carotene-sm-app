import { Children, useId } from "react";

import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { cn } from "@/lib/utils";
import { FadeIn } from "@/components/shared/FadeIn";
import { Frame, FramePanel } from "@/components/reui/frame";
import { TablePagination } from "@/components/shared/TablePagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { DataTableHeader } from "@/components/shared/DataTableHeader";
import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { TableRowsSkeleton } from "@/components/shared/TableRowsSkeleton";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { getPhoneTableStyles } from "@/utils/shared/phoneTableStyles";

// A table is never narrower than this. A phone shows cards instead
const TABLE_MIN_WIDTH_PX = 704;

// The table of every list page, with 30 rows on a page. On a phone each row becomes a small card, made from its columns.
// Without rows it shows emptyPicture (see Illustration), emptyMessage and emptyAction.
// actions: a few buttons beside the title. toolbar: the row below it, with the search and the filters first. What comes
// after them stands on the right.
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
  toolbar,
  children,
  gridStyle,
  paginated = true,
  contentMinWidthPx,
  onColumnMove,
  count,
  footer,
  contentOf,
}) {
  const rows = Children.toArray(children);
  // Other rows, such as after a filter, start on page 1
  const { page, pageCount, setPage, start, end } = useTablePagination({
    total: rows.length,
    resetKey: rows.map((row) => row.key).join("\0"),
  });
  const hasRows = !isLoading && !isEmpty;
  const isPaged = paginated && hasRows;
  const pager =
    footer ??
    (isPaged && pageCount > 1 ? (
      <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} total={rows.length} />
    ) : null);

  return (
    <FadeIn as="section" className="w-full min-w-0">
      <Frame>
        <DataTableTitleBar title={title} description={description} actions={actions} count={count} />

        <FramePanel className="p-0">
          {toolbar ? (
            <div className="flex flex-wrap items-center justify-between gap-controls border-b px-card py-2.5 empty:hidden">{toolbar}</div>
          ) : null}

          <TableScrollArea columns={columns} contentMinWidthPx={contentMinWidthPx}>
            <DataTableHeader
              columns={columns}
              gridClass={gridClass}
              gridStyle={gridStyle}
              isWide={Boolean(contentMinWidthPx)}
              onColumnMove={onColumnMove}
            />

            <FadeInOnChange tab={`${contentOf} ${page} ${isLoading}`}>
              {isLoading ? <TableRowsSkeleton columns={columns} gridClass={gridClass} gridStyle={gridStyle} /> : null}
              {isEmpty && !isLoading ? (
                <EmptyState picture={emptyPicture} message={emptyMessage} action={emptyAction} />
              ) : null}
              {hasRows ? <div className="divide-y">{isPaged ? rows.slice(start, end) : rows}</div> : null}
            </FadeInOnChange>
          </TableScrollArea>

          {pager ? <div className="border-t px-card py-2">{pager}</div> : null}
        </FramePanel>
      </Frame>
    </FadeIn>
  );
}

// Around the header and the rows: makes cards of the rows on a phone, and scrolls sideways when the table is too wide
function TableScrollArea({ columns, contentMinWidthPx, children }) {
  const tableId = useId();

  return (
    <>
      <style>{getPhoneTableStyles(tableId, columns)}</style>
      {/* Scrolls sideways without bouncing at the ends. `relative` keeps hidden labels inside it */}
      <div data-table={tableId} className="relative max-w-full overflow-x-auto overscroll-x-none">
        {/* The header and each row are separate grids. A long text must not make the columns of its own row wider */}
        <div
          className={cn("md:min-w-(--table-min-width) [&_.grid]:w-full", !contentMinWidthPx && "[&_.grid>*]:min-w-0")}
          style={{ "--table-min-width": `${Math.max(contentMinWidthPx ?? 0, TABLE_MIN_WIDTH_PX)}px` }}
        >
          {children}
        </div>
      </div>
    </>
  );
}
