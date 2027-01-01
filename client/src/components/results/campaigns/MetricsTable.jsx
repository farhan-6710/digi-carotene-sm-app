import { Columns3 } from "lucide-react";

import { MetricsTableRow } from "@/components/results/campaigns/MetricsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { metricsGridLayout } from "@/utils/results/campaigns/metricsTable";

// A table of numbers with the columns the user chose: ad sets, ads, days, or the numbers by age, gender or placement.
// rows: { id, to, leading, metrics }. `leading` fills the first columns, `to` opens a page
// columnChoice: from useAdColumns or useGoogleDailyColumns. formatMetric: (metrics, column) => text
export function MetricsTable({
  title,
  description,
  leadingColumns,
  isNamed = false,
  rows,
  columnChoice,
  formatMetric,
  actions,
  isLoading = false,
  didNotLoad = false,
  emptyMessage,
}) {
  const { allColumns, chosenColumns, setColumnIds, moveColumn } = columnChoice;
  const { gridStyle, contentMinWidthPx } = metricsGridLayout(leadingColumns.length, chosenColumns.length, isNamed);

  return (
    <DataTable
      title={title}
      description={description}
      count={isLoading || didNotLoad ? undefined : rows.length}
      gridStyle={gridStyle}
      contentMinWidthPx={contentMinWidthPx}
      columns={[
        ...leadingColumns,
        ...chosenColumns.map(({ id, label, title: explanation }) => ({
          id,
          label,
          title: explanation ? `${label}: ${explanation}` : label,
          align: "right",
          reorderable: true,
        })),
      ]}
      onColumnMove={moveColumn}
      actions={
        <>
          <FilterMenu
            hasNameInside
            label="Columns"
            Icon={Columns3}
            // Some columns are always chosen, so this is no filter
            isActive={false}
            options={allColumns.map((column) => ({ value: column.id, label: column.label }))}
            value={chosenColumns.map((column) => column.id)}
            onChange={setColumnIds}
          />
          {actions}
        </>
      }
      isLoading={isLoading}
      isEmpty={rows.length === 0}
      emptyPicture={didNotLoad ? undefined : "no-results"}
      emptyMessage={didNotLoad ? "These numbers could not be loaded." : emptyMessage}
    >
      {rows.map((row) => (
        <MetricsTableRow
          key={row.id}
          row={row}
          columns={chosenColumns}
          formatMetric={formatMetric}
          gridStyle={gridStyle}
        />
      ))}
    </DataTable>
  );
}
