import type {
  BenchmarkMethod,
  KpiDirection,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { WindowCandidate } from "@/features/growth-and-analytics/types/learningHooks";

export function isBetter(
  a: number,
  b: number,
  direction: KpiDirection,
): boolean {
  return direction === "lower" ? a < b : a > b;
}

export function pickNonOverlapping(
  sorted: WindowCandidate[],
  count: number,
): WindowCandidate[] {
  const picked: WindowCandidate[] = [];
  for (const candidate of sorted) {
    if (picked.length >= count) break;
    const overlaps = picked.some(
      (p) => candidate.start <= p.end && candidate.end >= p.start,
    );
    if (!overlaps) picked.push(candidate);
  }
  return picked;
}

export function percentileWindow(
  sortedBestFirst: WindowCandidate[],
  p: number,
): WindowCandidate | null {
  if (sortedBestFirst.length === 0) return null;
  const index = Math.min(
    sortedBestFirst.length - 1,
    Math.max(0, Math.floor((1 - p) * (sortedBestFirst.length - 1))),
  );
  return sortedBestFirst[index] ?? null;
}

/** Best window(s) by method: p80 = one window at the 80th percentile, top3 / best = non-overlapping best. */
export function pickBenchmarkWindows(
  candidates: WindowCandidate[],
  method: BenchmarkMethod,
  direction: KpiDirection,
): WindowCandidate[] {
  const sorted = [...candidates].sort((a, b) =>
    isBetter(a.primaryValue, b.primaryValue, direction) ? -1 : 1,
  );

  let picked: WindowCandidate[] = [];
  if (method === "p80") {
    const one = percentileWindow(sorted, 0.8);
    if (one) picked = [one];
  } else {
    picked = pickNonOverlapping(sorted, method === "top3" ? 3 : 1);
  }
  return picked;
}
