import { describe, expect, it } from "vitest";

import {
  describeRuleConditions,
  emptyRuleFormValues,
  formValuesToRule,
  moveItem,
  ruleToFormValues,
  toFollowUpDefaults,
} from "@/utils/crm/crmSettingsUtils";

describe("moveItem", () => {
  it("moves one item and leaves the first list alone", () => {
    const list = ["a", "b", "c"];
    expect(moveItem(list, 1, -1)).toEqual(["b", "a", "c"]);
    expect(list).toEqual(["a", "b", "c"]);
  });

  it("changes nothing past the first or last place", () => {
    expect(moveItem(["a", "b"], 0, -1)).toEqual(["a", "b"]);
    expect(moveItem(["a", "b"], 1, 1)).toEqual(["a", "b"]);
  });
});

describe("toFollowUpDefaults", () => {
  it("sends only the changed numbers, so nobody else's change is overwritten", () => {
    expect(toFollowUpDefaults({ cold_after_days: "20" })).toEqual({ cold_after_days: 20 });
  });

  it("sends an empty field as null, never as 0", () => {
    expect(toFollowUpDefaults({ follow_up_offset_days: "" })).toEqual({ follow_up_offset_days: null });
    expect(toFollowUpDefaults({ follow_up_offset_days: "0" })).toEqual({ follow_up_offset_days: 0 });
  });
});

describe("the form of an assignment rule", () => {
  const rule = {
    name: "Meta",
    conditions: { sources: ["meta"], campaign: "diwali", cities: [], services: [] },
    strategy: "fixed",
    member_ids: ["1"],
    priority: 2,
    active: false,
  };

  it("saves a rule that was not changed as it was", () => {
    expect(formValuesToRule(ruleToFormValues(rule))).toEqual(rule);
  });

  it("opens a rule without conditions", () => {
    expect(ruleToFormValues({ ...rule, conditions: {} })).toMatchObject({ sources: [], campaign: "", cities: [] });
  });

  it("sends an empty priority as null, and every picked member, so the server can refuse them", () => {
    const values = { ...emptyRuleFormValues(3), strategy: "fixed", memberIds: ["1", "2"], priority: "" };
    expect(formValuesToRule(values)).toMatchObject({ priority: null, member_ids: ["1", "2"] });
  });
});

describe("describeRuleConditions", () => {
  it("names the values, or says that any lead matches", () => {
    const label = (type, key) => `${type} ${key}`;
    expect(describeRuleConditions({ conditions: { sources: ["a", "b"], cities: ["c"] } }, label)).toBe(
      "Source: source a, source b · City: city c",
    );
    expect(describeRuleConditions({ conditions: {} }, label)).toBe("Any lead");
  });
});
