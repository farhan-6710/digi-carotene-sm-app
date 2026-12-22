import { DailyMetricsBreakdownSelect } from "@/components/growth/tables/DailyMetricsBreakdownSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { MultiSelect } from "@/components/shared/MultiSelect";

/** Column picker and breakdown select above the Meta daily metrics table. */
export function MetaDailyTableOptions({
  selectedColumnIds,
  onColumnIdsChange,
  metricOptions,
  breakdowns,
  onBreakdownsChange,
  showDemographicBreakdown,
}) {
  return (
    <TableFilters
      title="Table options"
      activeCount={
        selectedColumnIds.length > 0 || breakdowns.length > 0 ? 1 : 0
      }
      className="w-full sm:w-72"
    >
      <div className="flex w-full min-w-0 flex-col gap-2">
        <MultiSelect
          id="meta-daily-metric-columns"
          label="Columns"
          value={selectedColumnIds}
          onChange={onColumnIdsChange}
          options={metricOptions}
          placeholder="Select columns"
          emptyMessage="No metrics available."
        />
        {showDemographicBreakdown ? (
          <DailyMetricsBreakdownSelect
            value={breakdowns}
            onChange={onBreakdownsChange}
          />
        ) : null}
      </div>
    </TableFilters>
  );
}
