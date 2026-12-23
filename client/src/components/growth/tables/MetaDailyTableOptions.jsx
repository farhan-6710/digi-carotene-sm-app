import { DailyMetricsBreakdownSelect } from "@/components/growth/tables/DailyMetricsBreakdownSelect";
import { FilterMenu } from "@/components/shared/FilterMenu";

// The choice of columns and the breakdown above the Meta daily metrics table
export function MetaDailyTableOptions({
  selectedColumnIds,
  onColumnIdsChange,
  metricOptions,
  breakdowns,
  onBreakdownsChange,
  showDemographicBreakdown,
}) {
  return (
    <>
      <FilterMenu label="Columns" options={metricOptions} value={selectedColumnIds} onChange={onColumnIdsChange} />
      {showDemographicBreakdown ? <DailyMetricsBreakdownSelect value={breakdowns} onChange={onBreakdownsChange} /> : null}
    </>
  );
}
