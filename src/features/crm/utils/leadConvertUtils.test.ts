import { describe, expect, test } from "bun:test";

import type { Lead } from "@/features/crm/types/types";
import { leadToConvertValues, toConvertLeadInput } from "@/features/crm/utils/leadConvertUtils";

const lead = { id: "l1", name: "Asha", company: "Acme", email: null, owner_id: null, expected_value_monthly: 5000, deal_type: "retainer", phone: "9", service_interest: ["seo"] } as unknown as Lead;

describe("leadToConvertValues", () => {
  test("leaves the retainer empty for a one-time project", () => {
    expect(leadToConvertValues({ ...lead, deal_type: "one_time" }).retainer).toBe("");
  });

  test("prefills from the company and expected value", () => {
    expect(leadToConvertValues(lead)).toMatchObject({ name: "Acme", retainer: "5000", ownerId: "none", email: "" });
  });
});

describe("toConvertLeadInput", () => {
  test("sends null for blank email, retainer and owner", () => {
    const input = toConvertLeadInput(lead, { ...leadToConvertValues(lead), retainer: " " }, null);
    expect(input.client).toMatchObject({ email: null, retainer_monthly: null, account_owner_id: null });
  });

  test("creates a project only with a manager", () => {
    const values = { ...leadToConvertValues(lead), makeProject: true };
    expect(toConvertLeadInput(lead, values, null).project).toBeNull();
    expect(toConvertLeadInput(lead, { ...values, managerId: "m1" }, null).project).toMatchObject({ project_name: "Acme", manager_id: "m1" });
  });
});
