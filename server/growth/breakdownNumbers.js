import { toNumbers } from "./metaAdRows";
import { hasAdDeliveryMetrics } from "./metaNumbers";
import { parseConversionsForTypes } from "./metaResults";

const divide = (value, by) => (by > 0 ? Number((value / by).toFixed(2)) : 0);

// One answer from Meta as { age, gender, placement, metrics }, or null when there is nothing to show.
// Placement has no `results`, so `resultTypes` says which actions count. Without them, too many would
export function toCell(insight, resultTypes) {
  const numbers = toNumbers(insight);
  const conversions =
    resultTypes?.size > 0 ? parseConversionsForTypes(insight.actions, resultTypes) : numbers.conversions;
  if (!hasAdDeliveryMetrics(insight) && conversions === 0) return null;

  return {
    age: insight.age?.trim() ?? null,
    gender: insight.gender?.trim().toLowerCase() ?? null,
    placement: insight.platform_position?.trim().toLowerCase() ?? null,
    metrics: { ...numbers, conversions, frequency: numbers.frequency || divide(numbers.impressions, numbers.reach) },
  };
}

// The numbers of several cells together
export function sumMetrics(cells) {
  const sum = (name) => cells.reduce((total, cell) => total + cell.metrics[name], 0);
  const spend = sum("spend");
  const impressions = sum("impressions");
  const reach = sum("reach");
  return {
    spend,
    impressions,
    reach,
    clicks: sum("clicks"),
    cpm: divide(spend * 1000, impressions),
    frequency: divide(impressions, reach),
    conversions: sum("conversions"),
  };
}
