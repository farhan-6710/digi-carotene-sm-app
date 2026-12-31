import { describe, expect, test } from "vitest";

import { countActiveLeadFilters, pageFromParams, parseLeadFilters, savedViewQuery, withLeadFilters } from "@/utils/leads/leadListParams";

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

  test("the star is a filter like the others: in the address, in a saved view and in the number of filters", () => {
    expect(withLeadFilters(params("owner=me&page=2"), { starred: true }).toString()).toBe("owner=me&starred=1");
    expect(withLeadFilters(params("starred=1"), { starred: false }).toString()).toBe("");
    expect(savedViewQuery(params("starred=1&page=2"))).toBe("starred=1");
    expect(["starred=1", "", "starred=abc"].map((query) => countActiveLeadFilters(parseLeadFilters(params(query))))).toEqual([1, 0, 0]);
  });

  test("exact dates stay when another filter changes, wrong dates count as all time", () => {
    expect(withLeadFilters(params("created=2026-11-01_2026-11-30"), { stages: ["won"] }).get("created")).toBe("2026-11-01_2026-11-30");
    expect(["2026-13-01_2026-11-30", "2026-11-01", "abc"].map((created) => parseLeadFilters(params(`created=${created}`)).created)).toEqual(["all", "all", "all"]);
  });
});
