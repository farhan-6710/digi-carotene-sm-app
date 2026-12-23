import { formatDay } from "@/utils/growth/learning/learningRange";
import { formatKpiValue } from "@/utils/growth/learning/formatKpiValue";
import { kpiDirection, kpiLabel } from "@/utils/growth/learning/defaultCampaignKpis";
import { formatGap, gapStatusLabel, readFrequencyRange } from "@/utils/growth/learning/gapStatus";
import { readKpiValue } from "@/utils/growth/learning/kpiFromMetrics";

// The target of a KPI in words: "₹60.00 or less", "10.0 or more" or "1.1 to 1.7". null without a target
export function targetText(key, targets, currencyCode) {
  if (key === "frequency") {
    const range = readFrequencyRange(targets);
    if (!range) return null;
    const [min, max] = [range.min, range.max].map((value) => formatKpiValue(key, value, currencyCode));
    return min === max ? min : `${min} to ${max}`;
  }

  const target = targets ? readKpiValue(targets, key) : null;
  if (target === null) return null;
  return `${formatKpiValue(key, target, currencyCode)} or ${kpiDirection(key) === "lower" ? "less" : "more"}`;
}

// The first sentence of Learning: how the main number does, and compared with what
export function mainNumberText(view) {
  const main = view.kpis.find((kpi) => kpi.primary);
  const name = main.label;
  const target = targetText(main.key, view.displayBenchmarkValues, view.currencyCode);

  if (main.current === null) return `There is no ${name.toLowerCase()} in these days, because there were no results.`;
  const current = `${name} is ${formatKpiValue(main.key, main.current, view.currencyCode)}`;
  if (target === null) return `${current}. There is nothing to compare it with yet.`;
  if (main.status === "not_enough_data") {
    return `${current}, but there are too few results to compare it. It takes ${view.kpiConfig.min_results} conversions.`;
  }
  const comparedWith = view.benchmarkIsDefault ? "a usual day" : "the benchmark";
  const gap = formatGap(main.gap);
  return `${current}, ${gap.includes("%") ? `${gap} than ${comparedWith}` : gap} (${target}).`;
}

// The other numbers, sorted by how they do: { status, title, items: ["CTR, 12% better"] }. Groups without numbers are left out
export function otherNumberGroups(kpis) {
  const others = kpis.filter((kpi) => !kpi.primary);

  return ["on_track", "below", "off_track", "not_enough_data"]
    .map((status) => ({
      status,
      title: gapStatusLabel(status),
      items: others
        .filter((kpi) => kpi.status === status)
        .map((kpi) => (status === "not_enough_data" ? kpi.label : `${kpi.label}, ${formatGap(kpi.gap)}`)),
    }))
    .filter((group) => group.items.length > 0);
}

const METHOD_TEXT = {
  top3: "the average of its 3 best periods",
  best: "its single best period",
  p80: "a level it beat in 1 of 5 periods",
};

// Where the numbers of a benchmark come from, in one sentence
export function benchmarkSourceText(benchmark) {
  if (benchmark.mode === "auto") return `Worked out from its own history: ${METHOD_TEXT[benchmark.method] ?? "its best periods"}.`;
  if (benchmark.mode === "manual") return "Typed in by the team.";
  if (!benchmark.agreed_with) return "Agreed with the client.";
  const day = benchmark.agreed_on ? ` on ${formatDay(benchmark.agreed_on)}` : "";
  return `Agreed with ${benchmark.agreed_with}${day}.`;
}

// The targets of a benchmark as rows: { key, label, value }
export function benchmarkTargets(values, kpiKeys, currencyCode) {
  return kpiKeys
    .map((key) => ({ key, label: kpiLabel(key), value: targetText(key, values, currencyCode) }))
    .filter((row) => row.value !== null);
}
