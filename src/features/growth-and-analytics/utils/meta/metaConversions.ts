/** Meta may return both `lead` and `onsite_conversion.lead_grouped` for the same event — count once per group. */
export const CONVERSION_ACTION_GROUPS: string[][] = [
  ["onsite_conversion.lead_grouped", "lead"],
  ["offsite_conversion.fb_pixel_purchase", "purchase"],
  ["offsite_conversion.fb_pixel_lead", "offsite_conversion.lead"],
  [
    "onsite_conversion.messaging_conversation_started_7d",
    "messaging_conversation_started_7d",
    "onsite_conversion.messaging_conversation_started_1d",
  ],
  [
    "onsite_conversion.messaging_first_reply",
    "onsite_conversion.total_messaging_connection",
  ],
];

export type InsightStatEntry = {
  action_type?: string;
  value?: string;
  indicator?: string;
  values?: Array<{ value?: string | number }>;
};

export function parseInsightStatList(entries?: InsightStatEntry[]): number {
  if (!entries?.length) return 0;

  let total = 0;
  for (const entry of entries) {
    if (entry.value != null && entry.value !== "") {
      total += Math.round(Number(entry.value));
      continue;
    }
    const nested = entry.values?.[0]?.value;
    if (nested != null && nested !== "") {
      total += Math.round(Number(nested));
    }
  }
  return total;
}

export function parseConversions(
  actions?: Array<{ action_type?: string; value?: string }>,
): number {
  if (!actions?.length) return 0;

  const byType = new Map<string, number>();
  for (const action of actions) {
    if (!action.action_type) continue;
    byType.set(action.action_type, Math.round(Number(action.value ?? 0)));
  }

  let total = 0;
  for (const group of CONVERSION_ACTION_GROUPS) {
    for (const type of group) {
      const value = byType.get(type);
      if (value != null && value > 0) {
        total += value;
        break;
      }
    }
  }
  return total;
}

/** Prefer Meta `results` (Ads Manager “Results”); fall back to deduped `actions`. */
export function parseInsightConversions(insight: {
  results?: InsightStatEntry[];
  actions?: Array<{ action_type?: string; value?: string }>;
}): number {
  const fromResults = parseInsightStatList(insight.results);
  if (fromResults > 0) return fromResults;
  return parseConversions(insight.actions);
}

/**
 * The `results` entries name their action type in `action_type` or in an
 * `indicator` like `actions:onsite_conversion.messaging_conversation_started`.
 * Collect those so we can count the matching `actions` on breakdowns (e.g.
 * placement) where Meta refuses to return `results`.
 */
export function extractResultActionTypes(
  insights: Array<{ results?: InsightStatEntry[] }>,
): Set<string> {
  const types = new Set<string>();
  for (const insight of insights) {
    for (const entry of insight.results ?? []) {
      const fromIndicator = entry.indicator?.includes(":")
        ? entry.indicator.split(":").pop()
        : entry.indicator;
      const type = entry.action_type ?? fromIndicator;
      if (type) types.add(type);
    }
  }
  return types;
}

/** Count only the given action types (used when `results` is unavailable). */
export function parseConversionsForTypes(
  actions: Array<{ action_type?: string; value?: string }> | undefined,
  allowedTypes: Set<string>,
): number {
  if (!actions?.length || allowedTypes.size === 0) return 0;

  let total = 0;
  for (const action of actions) {
    if (action.action_type && allowedTypes.has(action.action_type)) {
      total += Math.round(Number(action.value ?? 0));
    }
  }
  return total;
}
