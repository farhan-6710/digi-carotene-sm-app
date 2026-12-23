import { ReferenceArea, ReferenceLine } from "recharts";

import { dayLabel } from "@/utils/growth/shared/formatters";

// Auto-benchmark windows, the frequency band and the benchmark line for the learning chart. Returned as a keyed array
// so each stays a direct child of the Recharts chart
export function renderLearningChartReferences({
  windows,
  freqRange,
  benchmarkValue,
  usingDefault,
}) {
  const references = windows.map((w) => (
    <ReferenceArea
      key={`${w.start}-${w.end}`}
      x1={dayLabel(w.start)}
      x2={dayLabel(w.end)}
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
              ? "Usual"
              : freqRange && freqRange.min !== freqRange.max
                ? "Middle"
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
