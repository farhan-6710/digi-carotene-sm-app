import { useId } from "react";

import { GapLabel } from "@/components/growth/learning/GapLabel";
import { FadeIn } from "@/components/shared/FadeIn";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { KPI_EXPLANATIONS } from "@/constants/growth/learning/kpiExplanations";
import { STAT_CARD_COLORS } from "@/constants/shared/statCardColors";
import { cn } from "@/lib/utils";
import { formatKpiValue } from "@/utils/growth/learning/formatKpiValue";
import { targetText } from "@/utils/growth/learning/learningWords";

// A card for each number: its value, what it should be and how far it is from that. The chosen one fills the chart
export function LearningKpiCards({ view, selectedKey, onSelect }) {
  const indicatorId = useId();
  const targetName = view.benchmarkIsDefault ? "Usual" : "Benchmark";

  return (
    <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none">
      {view.kpis.map((kpi, index) => {
        const isSelected = selectedKey === kpi.key;
        const target = targetText(kpi.key, view.displayBenchmarkValues, view.currencyCode);
        return (
          <FadeIn
            as="button"
            key={kpi.key}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(kpi.key)}
            className={cn(
              "relative isolate flex min-w-0 cursor-pointer flex-col gap-1 raised-card p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary",
              STAT_CARD_COLORS[index % STAT_CARD_COLORS.length].line,
            )}
          >
            {isSelected ? (
              <SlidingTabIndicator id={indicatorId} radius={16} className="-inset-px border border-primary bg-secondary" />
            ) : null}
            <span className="text-sm text-muted-foreground">
              {kpi.label}
              {kpi.primary ? " · main number" : ""}
            </span>
            <span className="big-number tabular-nums">{formatKpiValue(kpi.key, kpi.current, view.currencyCode)}</span>
            <GapLabel status={kpi.status} gap={kpi.gap} />
            <span className="text-xs text-muted-foreground">{target ? `${targetName}: ${target}` : "Nothing to compare with"}</span>
            <span className="mt-auto pt-1 text-xs text-pretty text-muted-foreground max-sm:hidden">{KPI_EXPLANATIONS[kpi.key]}</span>
          </FadeIn>
        );
      })}
    </div>
  );
}
