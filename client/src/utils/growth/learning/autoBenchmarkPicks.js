function isBetter(a, b, direction) {
  return direction === "lower" ? a < b : a > b;
}

function pickNonOverlapping(sorted, count) {
  const picked = [];
  for (const candidate of sorted) {
    if (picked.length >= count) break;
    const overlaps = picked.some(
      (p) => candidate.start <= p.end && candidate.end >= p.start,
    );
    if (!overlaps) picked.push(candidate);
  }
  return picked;
}

function percentileWindow(sortedBestFirst, p) {
  if (sortedBestFirst.length === 0) return null;
  const index = Math.min(
    sortedBestFirst.length - 1,
    Math.max(0, Math.floor((1 - p) * (sortedBestFirst.length - 1))),
  );
  return sortedBestFirst[index] ?? null;
}

/** Best window(s) by method: p80 = one window at the 80th percentile, top3 / best = non-overlapping best. */
export function pickBenchmarkWindows(candidates, method, direction) {
  const sorted = [...candidates].sort((a, b) =>
    isBetter(a.primaryValue, b.primaryValue, direction) ? -1 : 1,
  );

  let picked = [];
  if (method === "p80") {
    const one = percentileWindow(sorted, 0.8);
    if (one) picked = [one];
  } else {
    picked = pickNonOverlapping(sorted, method === "top3" ? 3 : 1);
  }
  return picked;
}
