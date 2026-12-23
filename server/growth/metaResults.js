// Meta can send one event under several names, such as `lead` and `onsite_conversion.lead_grouped`.
// Each line holds the names of one event, and only the first one found counts
const CONVERSION_ACTION_GROUPS = [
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

function parseInsightStatList(entries) {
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

// The results of an ad from its `actions`, each event once
export function parseConversions(actions) {
  if (!actions?.length) return 0;

  const byType = new Map();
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

// The "Results" of Ads Manager when Meta sends them, otherwise counted from the `actions`
export function parseInsightConversions(insight) {
  const fromResults = parseInsightStatList(insight.results);
  if (fromResults > 0) return fromResults;
  return parseConversions(insight.actions);
}

// Which actions Meta counts as a result here. The name is in `action_type`, or in an `indicator` such as
// `actions:onsite_conversion.messaging_conversation_started`. Placement needs it, because it has no `results`
export function extractResultActionTypes(insights) {
  const types = new Set();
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

// The results when only these action types count
export function parseConversionsForTypes(actions, allowedTypes) {
  if (!actions?.length || allowedTypes.size === 0) return 0;

  let total = 0;
  for (const action of actions) {
    if (action.action_type && allowedTypes.has(action.action_type)) {
      total += Math.round(Number(action.value ?? 0));
    }
  }
  return total;
}
