import { describe, expect, test } from "vitest";

import { buildMergeFields } from "@/features/crm/utils/leadMergeUtils";

const lead = { name: "Asha", phone: "111", phone_e164: "+91111" };
const other = { name: "Asha K", phone: "222", phone_e164: "+91222" };

describe("buildMergeFields", () => {
  test("keeps the current values by default", () => {
    expect(buildMergeFields(lead, other, {})).toMatchObject({ name: "Asha", phone: "111" });
    expect(buildMergeFields(lead, other, {}).phone_e164).toBeUndefined();
  });

  test("takes the other value and its E.164 phone when picked", () => {
    expect(buildMergeFields(lead, other, { phone: "other" })).toMatchObject({ phone: "222", phone_e164: "+91222" });
  });
});
