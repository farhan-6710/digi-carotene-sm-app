import { Input } from "@/components/ui/input";
import { KPI_EXPLANATIONS } from "@/constants/growth/learning/kpiExplanations";
import { withFrequencyMax, withFrequencyMin, withTypedTarget } from "@/utils/growth/learning/benchmarkManualValues";
import { benchmarkPreviewRow, typedTarget } from "@/utils/growth/learning/benchmarkFormValues";
import { kpiDirection, kpiLabel, kpiUnit } from "@/utils/growth/learning/defaultCampaignKpis";
import { formatKpiValue } from "@/utils/growth/learning/formatKpiValue";
import { formatGap } from "@/utils/growth/learning/gapStatus";
import { targetText } from "@/utils/growth/learning/learningWords";

// One number of a benchmark: what it means, its target, and how the last 7 days do against it.
// onChange: undefined for Auto, which only shows its targets. Frequency has a lowest and a highest value
export function BenchmarkTargetRow({ kpiKey, isMain, targets, lastWeek, currencyCode, onChange, disabled }) {
  const label = kpiLabel(kpiKey);
  const { current, gap } = benchmarkPreviewRow(kpiKey, lastWeek, targets, kpiDirection(kpiKey));
  const isFrequency = kpiKey === "frequency";

  const field = (name, value, update) => (
    <Input
      type="number"
      step="any"
      min={0}
      inputMode="decimal"
      className="w-20 text-right"
      aria-label={name}
      value={value ?? ""}
      disabled={disabled}
      onChange={(event) => onChange((prev) => update(prev, event.target.value))}
    />
  );

  return (
    <div className="space-y-1 py-3">
      <div className="flex min-h-10 items-center justify-between gap-3">
        <p className="min-w-0 font-semibold">
          {label}
          {isMain ? <span className="block text-xs font-normal text-muted-foreground">main number</span> : null}
        </p>
        {!onChange ? (
          <span className="shrink-0 text-right tabular-nums">{targetText(kpiKey, targets, currencyCode) ?? "—"}</span>
        ) : isFrequency ? (
          <div className="flex shrink-0 items-center gap-2">
            {field(`${label}, lowest`, targets.frequency_min, withFrequencyMin)}
            to
            {field(`${label}, highest`, targets.frequency_max, withFrequencyMax)}
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            {field(label, typedTarget(targets, kpiKey), (prev, text) => withTypedTarget(prev, kpiKey, text))}
            <span className="w-8 text-muted-foreground">{kpiUnit(kpiKey, currencyCode)}</span>
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{KPI_EXPLANATIONS[kpiKey]}</p>
      <p className="text-xs">
        Last 7 days: {formatKpiValue(kpiKey, current, currencyCode)}
        {gap === null ? "" : `, ${formatGap(gap)}`}
      </p>
    </div>
  );
}
