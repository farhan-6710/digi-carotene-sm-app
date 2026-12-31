import { ReferenceArea, ReferenceLine } from "recharts";

import { dayLabel } from "@/utils/results/shared/formatters";

// What the benchmark line shows. hasBand: the target is a lowest and a highest value
function getLineLabel(usingDefault, hasBand) {
  if (usingDefault) return "Usual";
  return hasBand ? "Middle" : "Benchmark";
}

// Auto-benchmark windows, the frequency band and the benchmark line for the learning chart. Returned as a keyed array
// so each stays a direct child of the Recharts chart
export function renderLearningChartReferences({
  windows,
  freqRange,
  benchmarkValue,
  usingDefault,
}) {
  const hasBand = freqRange && freqRange.min !== freqRange.max;
  const references = windows.map((w) => (
    <ReferenceArea
      key={`${w.start}-${w.end}`}
      x1={dayLabel(w.start)}
      x2={dayLabel(w.end)}
      fill="var(--chart-1)"
      fillOpacity={0.1}
    />
  ));

  if (hasBand) {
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
        stroke="var(--chart-2)"
        strokeDasharray="4 4"
        strokeWidth={1.5}
        label={{
          value: getLineLabel(usingDefault, hasBand),
          position: "insideTopRight",
          fontSize: 11,
          fill: "var(--muted-foreground)",
        }}
      />,
    );
  }

  return references;
}
