import { MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import type { CampaignTableKpiCellsProps } from "@/features/growth-and-analytics/types/campaignComponents";
import { formatGapPercent, gapStatusLabel } from "@/features/growth-and-analytics/utils/learning/gapStatus";
import { formatCpm } from "@/features/growth-and-analytics/utils/shared/formatters";

/** Primary KPI (vs benchmark) and gap-to-benchmark cells of a campaign row. */
export function CampaignTableKpiCells({ row }: CampaignTableKpiCellsProps) {
  return (
    <>
    <div className="text-right font-mono text-sm text-foreground">
      <MobileLabel>PRIMARY KPI</MobileLabel>
      {row.primaryKpiCurrent == null
        ? "—"
        : formatCpm(row.primaryKpiCurrent)}
      {row.benchmarkValue != null ? (
        <span className="block text-[11px] text-muted-foreground">
          vs {formatCpm(row.benchmarkValue)}
        </span>
      ) : null}
    </div>
    <div className="text-right text-sm">
      <MobileLabel>GAP</MobileLabel>
      {row.gapStatus ? (
        <>
          <span className="font-mono tabular-nums">
            {formatGapPercent(row.gap ?? null)}
          </span>
          <span className="mt-0.5 block text-[11px] text-muted-foreground">
            {gapStatusLabel(row.gapStatus)}
          </span>
        </>
      ) : (
        <span className="text-muted-foreground">—</span>
      )}
    </div>
    </>
  );
}
