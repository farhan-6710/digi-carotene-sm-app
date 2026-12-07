import { BenchmarkTargetCell } from "@/features/growth-and-analytics/components/learning/BenchmarkTargetCell";
import type { BenchmarkPreviewTableProps } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import { benchmarkPreviewRow } from "@/features/growth-and-analytics/utils/learning/benchmarkFormValues";
import { kpiLabel } from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import { formatGapPercent } from "@/features/growth-and-analytics/utils/learning/gapStatus";

/** Target vs current 7 days and gap per KPI, plus the auto windows used. */
export function BenchmarkPreviewTable({
  view,
  mode,
  kpiKeys,
  current7d,
  previewValues,
  manualValues,
  onManualValuesChange,
  preview,
}: BenchmarkPreviewTableProps) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">
          {mode === "auto" ? "Preview" : "Target values"}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Current is the last 7 days. Frequency uses a min–max ideal band;
          other KPIs use a single target. Gap rules match the Learning cards.
        </p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5 font-medium">KPI</th>
              <th className="px-3 py-2.5 font-medium">Target</th>
              <th className="px-3 py-2.5 font-medium">Current 7d</th>
              <th className="px-3 py-2.5 font-medium">Gap</th>
            </tr>
          </thead>
          <tbody>
            {kpiKeys.map((key) => {
              const card = view.kpis.find((k) => k.key === key);
              const direction = card?.direction ?? "higher";
              const { current, freqRange, target, gap } = benchmarkPreviewRow(
                key,
                current7d,
                previewValues,
                direction,
              );
              return (
                <tr key={key} className="border-t border-border">
                  <td className="px-3 py-2.5">
                    <span className="font-medium text-foreground">
                      {kpiLabel(key)}
                    </span>
                    {key === view.kpiConfig.primaryKpi ? (
                      <span className="ml-1 text-xs text-muted-foreground">
                        Primary
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5">
                    <BenchmarkTargetCell
                      kpiKey={key}
                      mode={mode}
                      target={target}
                      freqRange={freqRange}
                      manualValues={manualValues}
                      onManualValuesChange={onManualValuesChange}
                    />
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-muted-foreground">
                    {current?.toFixed(2) ?? "—"}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-muted-foreground">
                    {formatGapPercent(gap)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {mode === "auto" && preview.windows.length > 0 ? (
        <p className="text-xs text-muted-foreground">
          Best windows:{" "}
          {preview.windows.map((w) => `${w.start}–${w.end}`).join(", ")}
          {preview.eligible > 0
            ? ` · ${preview.eligible} eligible windows`
            : null}
        </p>
      ) : null}
    </section>
  );
}
