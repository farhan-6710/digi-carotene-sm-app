import type { BenchmarkValues, CampaignKpiKey } from "@/features/growth-and-analytics/types/benchmarks";

function parseInput(raw: string): number | undefined {
  return raw === "" ? undefined : Number(raw);
}

/** New frequency min; `frequency` becomes the band mid (or the min alone). */
export function withFrequencyMin(prev: BenchmarkValues, raw: string): BenchmarkValues {
  const min = parseInput(raw);
  const max = prev.frequency_max;
  const mid = min != null && max != null ? (min + max) / 2 : min;
  return { ...prev, frequency_min: min, frequency: mid };
}

/** New frequency max; `frequency` becomes the band mid (or the max alone). */
export function withFrequencyMax(prev: BenchmarkValues, raw: string): BenchmarkValues {
  const max = parseInput(raw);
  const min = prev.frequency_min;
  const mid = min != null && max != null ? (min + max) / 2 : max;
  return { ...prev, frequency_max: max, frequency: mid };
}

export function withManualValue(prev: BenchmarkValues, key: CampaignKpiKey, raw: string): BenchmarkValues {
  return { ...prev, [key]: parseInput(raw) };
}
