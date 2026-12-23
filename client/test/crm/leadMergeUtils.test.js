import { describe, expect, test } from "vitest";

import { buildMergeFields, findMergeableLeads } from "@/utils/crm/leadMergeUtils";

import { makeTestLead } from "./leadTestFixtures";

const lead = { name: "Asha", phone: "111", phone_e164: "+91111" };
const other = { name: "Asha K", phone: "222", phone_e164: "+91222" };

describe("buildMergeFields", () => {
  test("keeps the current values by default", () => {
    expect(buildMergeFields(lead, other, {})).toMatchObject({ name: "Asha", phone: "111" });
    expect(buildMergeFields(lead, other, {}).phone_e164).toBeUndefined();
  });

  test("takes the other value when picked. The server works out the international number", () => {
    expect(buildMergeFields(lead, other, { phone: "other" })).toMatchObject({ name: "Asha", phone: "222" });
  });
});

describe("findMergeableLeads", () => {
  const leads = [
    makeTestLead({ id: "a", name: "Asha" }),
    makeTestLead({ id: "b", name: "Ravi", company: "Asha Sweets" }),
    makeTestLead({ id: "c", name: "Asha", converted_client_id: "client-1" }),
  ];

  test("finds by name or company, but not the lead itself or a converted lead", () => {
    expect(findMergeableLeads(leads, "a", " asha ").map((lead) => lead.id)).toEqual(["b"]);
  });

  test("shows 8 leads at most", () => {
    const many = Array.from({ length: 20 }, (_, index) => makeTestLead({ id: String(index) }));
    expect(findMergeableLeads(many, "x", "")).toHaveLength(8);
  });
});
