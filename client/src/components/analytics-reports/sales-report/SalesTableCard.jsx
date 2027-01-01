import { ChartCard } from "@/components/shared/ChartCard";
import { TablePagination } from "@/components/shared/TablePagination";
import { SALES_TABLE_BOX_CLASS, SALES_TABLE_CLASS, SALES_TH_CLASS } from "@/constants/analytics-reports/sales-report/salesReport";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { TABLE_HEADER_CLASS } from "@/constants/shared/tableHeader";
import { cn } from "@/lib/utils";

// A card with a table of the sales report, in pages. columns: the headers. renderRow: gives the <tr> of one row.
// scope: the filters and the period. Other ones start at the first page again
export function SalesTableCard({ title, description, emptyMessage, columns, rows, renderRow, scope }) {
  const { page, pageCount, setPage, start, end } = useTablePagination({
    total: rows.length,
    resetKey: JSON.stringify(scope),
  });

  return (
    <ChartCard
      title={title}
      description={description}
      contentOf={page}
      isEmpty={rows.length === 0}
      emptyMessage={emptyMessage}
    >
      <div className={SALES_TABLE_BOX_CLASS}>
        <table className={SALES_TABLE_CLASS}>
          <thead>
            <tr className={cn("border-b", TABLE_HEADER_CLASS)}>
              {columns.map((label) => (
                <th key={label} className={SALES_TH_CLASS}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">{rows.slice(start, end).map(renderRow)}</tbody>
        </table>
      </div>
      {pageCount > 1 ? (
        <div className="border-t pt-2.5">
          <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} total={rows.length} />
        </div>
      ) : null}
    </ChartCard>
  );
}
