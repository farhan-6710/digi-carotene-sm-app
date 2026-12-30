// The fields of the form for a new rule
export function emptyRuleFormValues() {
  return {
    name: "",
    sources: [],
    campaign: "",
    cities: [],
    services: [],
    strategy: "round_robin",
    memberIds: [],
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
    active: rule.active,
  };
}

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
