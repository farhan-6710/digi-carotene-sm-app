import { DailyMetricsBreakdownSelect } from "@/features/growth-and-analytics/components/tables/DailyMetricsBreakdownSelect";
import type { MetaDailyTableOptionsProps } from "@/features/growth-and-analytics/types/metricTableComponents";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { MultiSelect } from "@/shared/components/MultiSelect";

/** Column picker and breakdown select above the Meta daily metrics table. */
export function MetaDailyTableOptions({
  selectedColumnIds,
  onColumnIdsChange,
  metricOptions,
  breakdowns,
  onBreakdownsChange,
  showDemographicBreakdown,
}: MetaDailyTableOptionsProps) {
  return (
    <ListingFiltersChrome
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
    </ListingFiltersChrome>
  );
}
