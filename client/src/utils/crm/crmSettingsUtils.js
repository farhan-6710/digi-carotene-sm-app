// A copy of the list with one item moved one step up (-1) or down (+1)
export function moveItem(items, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

// The fields of the form for a new rule
export function emptyRuleFormValues(priority) {
  return {
    name: "",
    sources: [],
    campaign: "",
    cities: [],
    services: [],
    strategy: "round_robin",
    memberIds: [],
    priority: String(priority),
    active: true,
  };
}

// The fields of the form for a rule that exists
export function ruleToFormValues(rule) {
  return {
    name: rule.name,
    sources: rule.conditions.sources ?? [],
    campaign: rule.conditions.campaign ?? "",
    cities: rule.conditions.cities ?? [],
    services: rule.conditions.services ?? [],
    strategy: rule.strategy,
    memberIds: rule.member_ids,
    priority: String(rule.priority),
    active: rule.active,
  };
}

// An empty number field is null, never 0, so the server asks for a number
const toNumber = (text) => (text.trim() === "" ? null : Number(text));

// The rule as the server saves it
export function formValuesToRule(values) {
  return {
    name: values.name.trim(),
    conditions: {
      sources: values.sources,
      campaign: values.campaign.trim(),
      cities: values.cities,
      services: values.services,
    },
    strategy: values.strategy,
    member_ids: values.memberIds,
    priority: toNumber(values.priority),
    active: values.active,
  };
}

// "Source: Meta Ads, Google Ads · City: Hyderabad" — or "Any lead" when there are no conditions
export function describeRuleConditions(rule, picklistLabel) {
  const { sources = [], campaign = "", cities = [], services = [] } = rule.conditions;
  const parts = [
    sources.length ? `Source: ${sources.map((key) => picklistLabel("source", key)).join(", ")}` : "",
    campaign ? `Campaign contains "${campaign}"` : "",
    cities.length ? `City: ${cities.map((key) => picklistLabel("city", key)).join(", ")}` : "",
    services.length
      ? `Service: ${services.map((key) => picklistLabel("service", key)).join(", ")}`
      : "",
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Any lead";
}

// Whether a typed number differs from the saved one
export const hasChangedDefaults = (draft, settings) =>
  Object.entries(draft).some(([name, text]) => text !== String(settings[name]));

// The follow-up numbers that were changed, as the server saves them
export function toFollowUpDefaults(draft) {
  return Object.fromEntries(Object.entries(draft).map(([name, text]) => [name, toNumber(text)]));
}
