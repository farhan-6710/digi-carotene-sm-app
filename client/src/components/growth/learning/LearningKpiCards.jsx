import { cn } from "@/lib/utils";
import { formatGapPercent, gapStatusLabel } from "@/utils/growth/learning/gapStatus";
import { formatKpiValue } from "@/utils/growth/learning/formatKpiValue";

function statusTone(status) {
  switch (status) {
    case "on_track":
      return "text-emerald-700 dark:text-emerald-300";
    case "below":
      return "text-amber-700 dark:text-amber-300";
    case "off_track":
      return "text-destructive";
    default:
      return "text-muted-foreground";
  }
}

// A card for each KPI: its value, its target and the gap. The chosen card fills the chart
export function LearningKpiCards({
  kpis,
  currencyCode,
  selectedKey,
  onSelect,
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {kpis.map((kpi) => {
        const selected = selectedKey === kpi.key;
        return (
          <button
            key={kpi.key}
            type="button"
            onClick={() => onSelect(kpi.key)}
            aria-pressed={selected}
            className={cn(
              "rounded-xl border bg-card p-5 text-left shadow-xs transition",
              selected
                ? "border-primary/50 ring-1 ring-primary/20"
                : "border-border hover:bg-muted/40",
            )}
          >
            <p className="truncate text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {kpi.label}
              {kpi.primary ? " · Primary" : ""}
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-foreground">
              {formatKpiValue(kpi.key, kpi.current, currencyCode)}
            </p>
            <p className="mt-2 truncate text-xs text-muted-foreground">
              {kpi.key === "frequency" &&
              kpi.benchmarkMin !== null &&
              kpi.benchmarkMax !== null
                ? kpi.benchmarkMin === kpi.benchmarkMax
                  ? `${kpi.benchmarkIsDefault ? "Default" : "Target"} ${formatKpiValue(kpi.key, kpi.benchmarkMin, currencyCode)}`
                  : `${kpi.benchmarkIsDefault ? "Default" : "Ideal"} ${formatKpiValue(kpi.key, kpi.benchmarkMin, currencyCode)}–${formatKpiValue(kpi.key, kpi.benchmarkMax, currencyCode)}`
                : kpi.benchmark !== null
                  ? `${kpi.benchmarkIsDefault ? "Default" : "Target"} ${formatKpiValue(kpi.key, kpi.benchmark, currencyCode)}`
                  : "No target set"}
            </p>
            <p className={cn("mt-2 text-xs font-medium", statusTone(kpi.status))}>
              {kpi.status === "not_enough_data" || kpi.gap === null
                ? gapStatusLabel(kpi.status)
                : `${formatGapPercent(kpi.gap)} · ${gapStatusLabel(kpi.status)}`}
            </p>
          </button>
        );
      })}
    </div>
  );
}
