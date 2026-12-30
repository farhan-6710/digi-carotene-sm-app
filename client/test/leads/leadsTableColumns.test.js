import { describe, expect, test } from "vitest";

import { DEFAULT_LEAD_COLUMNS } from "@/constants/leads/leadColumns";
import { toLeadColumnIds } from "@/utils/leads/leadsTableColumns";

describe("the columns of the lead list", () => {
  test("shows the defaults when nothing was chosen, or nothing that still exists", () => {
    expect(new Set(toLeadColumnIds())).toEqual(new Set(DEFAULT_LEAD_COLUMNS));
    expect(new Set(toLeadColumnIds(["fax"]))).toEqual(new Set(DEFAULT_LEAD_COLUMNS));
  });

  test("always shows the name, first, and leaves out columns that do not exist any more", () => {
    expect(toLeadColumnIds(["email", "fax"])).toEqual(["name", "email"]);
  });
});
