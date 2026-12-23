import { LEARNING_RATIO_KPI_KEYS } from "@/constants/growth/learning/learning";

function parseInput(raw) {
  return raw === "" ? undefined : Number(raw);
}

// New frequency min; `frequency` becomes the band mid (or the min alone)
export function withFrequencyMin(prev, raw) {
  const min = parseInput(raw);
  const max = prev.frequency_max;
  const mid = min != null && max != null ? (min + max) / 2 : min;
  return { ...prev, frequency_min: min, frequency: mid };
}

// New frequency max; `frequency` becomes the band mid (or the max alone)
export function withFrequencyMax(prev, raw) {
  const max = parseInput(raw);
  const min = prev.frequency_min;
  const mid = min != null && max != null ? (min + max) / 2 : max;
  return { ...prev, frequency_max: max, frequency: mid };
}

// New target. A rate is typed as a percentage and saved as a part of 1, as Auto saves it: 1.4 becomes 0.014
export function withTypedTarget(prev, key, raw) {
  const value = parseInput(raw);
  return { ...prev, [key]: value !== undefined && LEARNING_RATIO_KPI_KEYS.has(key) ? value / 100 : value };
}
