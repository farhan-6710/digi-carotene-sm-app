import { describe, expect, test } from "vitest";

import { pageFromParams, savedViewQuery, withLeadFilters } from "@/utils/crm/leadListParams";

const params = (query) => new URLSearchParams(query);

describe("the leads list in the address", () => {
  test("another filter starts at the first page", () => {
    expect(withLeadFilters(params("owner=me&page=3"), { stages: ["new"] }).toString()).toBe("owner=me&stage=new");
  });

  test("a wrong page number means the first page", () => {
    expect(["page=2", "", "page=0", "page=abc", "page=-4"].map((query) => pageFromParams(params(query)))).toEqual([2, 1, 1, 1, 1]);
  });

  test("a saved view keeps the filters, not the page or the open column of the board", () => {
    expect(savedViewQuery(params("stage=new&page=2&column=won&closed=1&deleted=1"))).toBe("stage=new");
  });
});
