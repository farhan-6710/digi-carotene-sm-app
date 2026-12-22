import { MobileLabel } from "@/components/growth/tables/tableBits";
import { formatGapPercent, gapStatusLabel } from "@/utils/growth/learning/gapStatus";
import { formatCpm } from "@/utils/growth/shared/formatters";

/** Primary KPI (vs benchmark) and gap-to-benchmark cells of a campaign row. */
export function CampaignTableKpiCells({ row, currencyCode }) {
  return (
    <>
    <div className="text-right font-mono text-sm text-foreground">
      <MobileLabel>PRIMARY KPI</MobileLabel>
      {row.primaryKpiCurrent == null
        ? "—"
        : formatCpm(row.primaryKpiCurrent, currencyCode)}
      {row.benchmarkValue != null ? (
        <span className="block text-[11px] text-muted-foreground">
          vs {formatCpm(row.benchmarkValue, currencyCode)}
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
