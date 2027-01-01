import { GapLabel } from "@/components/results/learning/GapLabel";
import { Frame, FrameHeader, FramePanel } from "@/components/reui/frame";
import { FadeIn } from "@/components/shared/FadeIn";
import { KPI_EXPLANATIONS } from "@/constants/results/learning/kpiExplanations";
import { STAT_CARD_CHOSEN_CLASS, STAT_CARD_CLICK_CLASS } from "@/constants/shared/statCardMarks";
import { cn } from "@/lib/utils";
import { formatKpiValue } from "@/utils/results/learning/kpiLabels";
import { targetText } from "@/utils/results/learning/learningWords";

// A card for each number: its value, what it should be and how far it is from that. The chosen one fills the chart.
// It looks like a StatCard, but it is a button
export function LearningKpiCards({ view, selectedKey, onSelect }) {
  const targetName = view.benchmarkIsDefault ? "Usual" : "Benchmark";

  return (
    <div className="grid gap-section sm:grid-cols-2 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none">
      {view.kpis.map((kpi) => {
        const isSelected = selectedKey === kpi.key;
        const target = targetText(kpi.key, view.displayBenchmarkValues, view.currencyCode);
        return (
          <FadeIn
            as="button"
            key={kpi.key}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(kpi.key)}
            className={cn("grid min-w-0 text-left", STAT_CARD_CLICK_CLASS, isSelected && STAT_CARD_CHOSEN_CLASS)}
          >
            <Frame>
              <FrameHeader className="flex-row flex-wrap items-center justify-between gap-x-2 py-2">
                <span className="font-semibold">{kpi.label}</span>
                {kpi.primary ? <span className="text-xs text-muted-foreground">key metric</span> : null}
              </FrameHeader>
              <FramePanel className="flex flex-col items-start gap-1">
                <span className="big-number tabular-nums">{formatKpiValue(kpi.key, kpi.current, view.currencyCode)}</span>
                <GapLabel status={kpi.status} gap={kpi.gap} />
                <span className="text-xs text-muted-foreground">
                  {target ? `${targetName}: ${target}` : "Nothing to compare with"}
                </span>
                <span className="mt-auto pt-1 text-xs text-pretty text-muted-foreground max-sm:hidden">
                  {KPI_EXPLANATIONS[kpi.key]}
                </span>
              </FramePanel>
            </Frame>
          </FadeIn>
        );
      })}
    </div>
  );
}
