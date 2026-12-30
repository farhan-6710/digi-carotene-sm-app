import { benchmarkTargets } from "@/utils/results/learning/learningWords";

// The targets of one benchmark, label and value in rows
export function BenchmarkTargets({ values, kpiKeys, currencyCode }) {
  return (
    <dl className="space-y-1">
      {benchmarkTargets(values, kpiKeys, currencyCode).map(({ key, label, value }) => (
        <div key={key} className="flex items-baseline justify-between gap-4">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="text-right tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
