import type { AssignmentRule, CrmPicklistType } from "@/features/crm/types/settingsTypes";
import type { AssignmentRuleFormValues, FollowUpDefaultsValues } from "@/features/crm/types/settingsTypes";

/** "Chose Competitor!" → "chose_competitor". Keys are stored on leads and never change. */
export function toPicklistKey(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/** Returns a copy with the item at `index` moved one step up (-1) or down (+1). */
export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function emptyRuleFormValues(priority: number): AssignmentRuleFormValues {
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

export function ruleToFormValues(rule: AssignmentRule): AssignmentRuleFormValues {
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

export function formValuesToRule(values: AssignmentRuleFormValues): Omit<AssignmentRule, "id"> {
  return {
    name: values.name.trim(),
    conditions: {
      sources: values.sources,
      campaign: values.campaign.trim(),
      cities: values.cities,
      services: values.services,
    },
    strategy: values.strategy,
    member_ids: values.strategy === "fixed" ? values.memberIds.slice(0, 1) : values.memberIds,
    priority: Number(values.priority),
    active: values.active,
  };
}

export function validateRuleForm(values: AssignmentRuleFormValues): string | null {
  if (!values.name.trim()) return "Rule name is required.";
  if (values.memberIds.length === 0) return "Pick at least one member.";
  if (values.strategy === "fixed" && values.memberIds.length > 1) {
    return "A fixed rule assigns to exactly one member.";
  }
  if (!Number.isInteger(Number(values.priority))) return "Priority must be a whole number.";
  return null;
}

/** "Source: Meta Ads, Google Ads · City: Hyderabad" — or "Any lead" when unconditioned. */
export function describeRuleConditions(
  rule: AssignmentRule,
  picklistLabel: (type: CrmPicklistType, key: string) => string,
): string {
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

/** Limits match the CHECK constraints on `crm_settings` (migrations 104, 111). */
export function validateFollowUpDefaults(values: FollowUpDefaultsValues): string | null {
  const offset = Number(values.offsetDays);
  const attempts = Number(values.nudgeAttempts);
  if (!Number.isInteger(offset) || offset < 0 || offset > 30) {
    return "Default next-step offset must be 0–30 days.";
  }
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 10) {
    return "No-answer attempts must be 1–10.";
  }
  const cold = Number(values.coldDays);
  if (!Number.isInteger(cold) || cold < 1 || cold > 90) {
    return "Days before a lead goes cold must be 1–90.";
  }
  return null;
}
