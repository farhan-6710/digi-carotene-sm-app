import { BenchmarkTargets } from "@/components/growth/learning/BenchmarkTargets";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { BENCHMARK_STATUS_LABELS } from "@/constants/growth/learning/learning";
import { formatDay } from "@/utils/growth/learning/learningDays";
import { benchmarkSourceText } from "@/utils/growth/learning/learningWords";

// One benchmark of the history: its status, its day, where it comes from and its targets
export function BenchmarkHistoryRow({ benchmark, kpiKeys, currencyCode }) {
  return (
    <li className="space-y-2 py-4 first:pt-0">
      <div className="flex items-baseline justify-between gap-3">
        <StatusLabel
          label={BENCHMARK_STATUS_LABELS[benchmark.status]}
          isOn={benchmark.status === "active"}
          className="font-semibold"
        />
        <span className="text-xs text-muted-foreground">{formatDay(benchmark.created_at.slice(0, 10))}</span>
      </div>
      <p>{benchmarkSourceText(benchmark)}</p>
      {benchmark.reason ? <p className="text-muted-foreground wrap-anywhere">{benchmark.reason}</p> : null}
      <BenchmarkTargets values={benchmark.values} kpiKeys={kpiKeys} currencyCode={currencyCode} />
    </li>
  );
}
