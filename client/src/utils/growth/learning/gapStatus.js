import { readKpiValue } from "@/utils/growth/learning/kpiFromMetrics";
import { GAP_BELOW_MIN, GAP_ON_TRACK_MIN } from "@/constants/growth/learning/learning";

// Direction-aware gap: positive = better than benchmark (PDF §7.5)
export function computeGap(current, benchmark, direction) {
  if (benchmark === 0) return null;
  if (direction === "lower") {
    return (benchmark - current) / benchmark;
  }
  return (current - benchmark) / benchmark;
}

// Frequency ideal band: inside [min, max] → gap 0 (on track). Outside → negative distance from nearest edge / mid
// (same §7.5 thresholds)
function computeFrequencyRangeGap(current, min, max) {
  if (!(min > 0) || max < min) return null;
  if (current >= min && current <= max) return 0;
  const mid = (min + max) / 2 || 1;
  if (current < min) return -((min - current) / mid);
  return -((current - max) / mid);
}

export function readFrequencyRange(values) {
  if (!values) return null;
  const min = values.frequency_min;
  const max = values.frequency_max;
  if (
    typeof min === "number" &&
    typeof max === "number" &&
    !Number.isNaN(min) &&
    !Number.isNaN(max) &&
    min > 0 &&
    max >= min
  ) {
    return { min, max };
  }
  const single = values.frequency;
  if (typeof single === "number" && single > 0) {
    return { min: single, max: single };
  }
  return null;
}

// Midpoint for chart ReferenceLine / list columns when a band exists
export function frequencyRangeMid(range) {
  if (!range) return null;
  return (range.min + range.max) / 2;
}

// The target of a KPI and how far the current value is from it. Frequency has a range instead of one target
export function compareWithTarget(key, current, targets, direction) {
  if (key === "frequency") {
    const range = readFrequencyRange(targets);
    const gap = current !== null && range ? computeFrequencyRangeGap(current, range.min, range.max) : null;
    return { range, target: frequencyRangeMid(range), gap };
  }

  const target = targets ? readKpiValue(targets, key) : null;
  const gap = current !== null && target !== null ? computeGap(current, target, direction) : null;
  return { range: null, target, gap };
}

// Up to 10% behind the target is on track, up to 25% is below, more is off track
export function gapToStatus(gap, volumeOk) {
  if (!volumeOk || gap === null) return "not_enough_data";
  if (gap >= GAP_ON_TRACK_MIN) return "on_track";
  if (gap >= GAP_BELOW_MIN) return "below";
  return "off_track";
}

// The gap in words: "5% better", "32% worse" or "as it should be"
export function formatGap(gap) {
  if (gap === null) return "—";
  const percent = Math.round(Math.abs(gap) * 100);
  if (percent === 0) return "as it should be";
  return `${percent}% ${gap > 0 ? "better" : "worse"}`;
}

const GAP_STATUS_LABELS = {
  on_track: "On track",
  below: "A bit behind",
  off_track: "Far behind",
  not_enough_data: "Not enough data",
};

export const gapStatusLabel = (status) => GAP_STATUS_LABELS[status];
