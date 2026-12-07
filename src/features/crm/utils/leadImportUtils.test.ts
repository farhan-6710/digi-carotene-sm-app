import { describe, expect, test } from "bun:test";

import type { CrmPicklistItem } from "@/features/crm/types/settingsTypes";
import { autoMapHeaders, buildImportRows, buildPicklistLookup } from "@/features/crm/utils/leadImportUtils";
import { titleCase } from "@/features/crm/utils/leadImportRowUtils";
import { parseCsv } from "@/features/crm/utils/csvUtils";

const picklists: CrmPicklistItem[] = [
  { id: "1", type: "source", key: "referral", label: "Referral", sort_order: 1, active: true },
  { id: "2", type: "service", key: "smm", label: "SMM", sort_order: 1, active: true },
];

describe("lead import", () => {
  test("Meta Lead Ads headers auto-map", () => {
    const mapping = autoMapHeaders(["id", "full_name", "phone_number", "email", "campaign_name", "city"]);
    expect(mapping.name).toBe(1);
    expect(mapping.phone).toBe(2);
    expect(mapping.campaign).toBe(4);
    expect(mapping.company).toBeNull();
  });

  test("title-cases names", () => {
    expect(titleCase("  ravi   KUMAR ")).toBe("Ravi Kumar");
  });

  test("normalises rows, validates, and flags duplicates", () => {
    const [header, ...data] = parseCsv(
      'full_name,phone_number,email,campaign_name,service\n' +
        'asha rao,p:+919876543210,,Diwali,"SMM, Website"\n' +
        'no contact,,,,\n' +
        'dup,9876543210,,,\n' +
        'existing,,old@x.com,,\n',
    );
    const rows = buildImportRows(data, autoMapHeaders(header), buildPicklistLookup(picklists), [
      { id: "lead-9", phone_e164: null, email: "old@x.com" },
    ]);
    expect(rows[0].columns).toMatchObject({
      name: "Asha Rao",
      phone_e164: "+919876543210",
      source: "meta_ads",
      service_interest: ["smm"],
    });
    expect(rows[0].errors).toEqual([]);
    expect(rows[1].errors).toContain("Phone or email is required");
    expect(rows[2].duplicateOf).toBe("file");
    expect(rows[3].duplicateOf).toBe("lead-9");
  });
});
