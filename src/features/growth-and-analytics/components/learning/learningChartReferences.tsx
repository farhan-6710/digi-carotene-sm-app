import type { ReactElement } from "react";
import { ReferenceArea, ReferenceLine } from "recharts";

import type { LearningChartReferencesInput } from "@/features/growth-and-analytics/types/learningComponents";
import { shortDate } from "@/features/growth-and-analytics/utils/learning/learningChartModel";

/**
 * Auto-benchmark windows, the frequency band and the benchmark line for the learning chart.
 * Returned as a keyed array so each stays a direct child of the Recharts chart.
 */
export function renderLearningChartReferences({
  windows,
  freqRange,
  benchmarkValue,
  usingDefault,
}: LearningChartReferencesInput): ReactElement[] {
  const references: ReactElement[] = windows.map((w) => (
    <ReferenceArea
      key={`${w.start}-${w.end}`}
      x1={shortDate(w.start)}
      x2={shortDate(w.end)}
      fill="var(--chart-1)"
      fillOpacity={0.1}
    />
  ));

  if (freqRange && freqRange.min !== freqRange.max) {
    references.push(
      <ReferenceArea
        key="frequency-band"
        y1={freqRange.min}
        y2={freqRange.max}
        fill="var(--chart-1)"
        fillOpacity={0.12}
      />,
    );
  }

  if (benchmarkValue !== null) {
    references.push(
      <ReferenceLine
        key="benchmark-line"
        y={benchmarkValue}
        stroke="var(--muted-foreground)"
        strokeDasharray="4 4"
        strokeWidth={1.5}
        label={{
          value:
            usingDefault
              ? "Default"
              : freqRange && freqRange.min !== freqRange.max
                ? "Ideal mid"
                : "Benchmark",
          position: "insideTopRight",
          fontSize: 11,
          fill: "var(--muted-foreground)",
        }}
      />,
    );
  }

  return references;
}
