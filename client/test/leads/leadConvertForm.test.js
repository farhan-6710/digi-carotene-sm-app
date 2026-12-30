import { describe, expect, test } from "vitest";

import { leadToConvertValues, toConvertData } from "@/utils/leads/leadConvertForm";

const lead = { id: "l1", name: "Asha", company: "Acme", email: null, owner_id: null, expected_value_monthly: 5000, deal_type: "retainer", phone: "9", service_interest: ["seo"] };

describe("leadToConvertValues", () => {
  test("leaves the retainer empty for a one-time project", () => {
    expect(leadToConvertValues({ ...lead, deal_type: "one_time" }).retainer).toBe("");
  });

  test("prefills from the company and expected value", () => {
    expect(leadToConvertValues(lead)).toMatchObject({ name: "Acme", retainer: "5000", ownerId: "none", email: "" });
  });
});

describe("toConvertData", () => {
  test("sends null for blank email, retainer and owner", () => {
    const input = toConvertData(lead, { ...leadToConvertValues(lead), retainer: "" }, null);
    expect(input.client).toMatchObject({ email: null, retainer_monthly: null, account_owner_id: null });
  });

  test("asks for a project only when the switch is on, also without a manager, so the server can say one is missing", () => {
    const values = leadToConvertValues(lead);
    expect(toConvertData(lead, { ...values, managerId: "m1" }, null).project).toBeNull();
    expect(toConvertData(lead, { ...values, makeProject: true }, null).project).toEqual({ type: "social", manager_id: null });
    expect(toConvertData(lead, { ...values, makeProject: true, managerId: "m1" }, null).project).toMatchObject({ manager_id: "m1" });
  });
});
