import { describe, expect, test } from "bun:test";

import { parseUrlParam, withUrlParam } from "@/shared/utils/urlParamUtils";

const SORTS = ["eta_asc", "newest"] as const;

describe("parseUrlParam", () => {
  test("returns the trimmed value when allowed", () => {
    expect(parseUrlParam(" newest ", "eta_asc", SORTS)).toBe("newest");
  });

  test("falls back to the default for missing, blank or unknown values", () => {
    expect(parseUrlParam(null, "eta_asc", SORTS)).toBe("eta_asc");
    expect(parseUrlParam("  ", "eta_asc", SORTS)).toBe("eta_asc");
    expect(parseUrlParam("oldest", "eta_asc", SORTS)).toBe("eta_asc");
  });

  test("accepts any non-empty value when no allow-list is given", () => {
    expect(parseUrlParam("client-42", "all")).toBe("client-42");
  });
});

describe("withUrlParam", () => {
  test("sets the param and keeps others without mutating the input", () => {
    const params = new URLSearchParams("tab=all");
    const next = withUrlParam(params, "sort", "newest", "eta_asc");
    expect(next.toString()).toBe("tab=all&sort=newest");
    expect(params.toString()).toBe("tab=all");
  });

  test("removes the param for the default or an empty value", () => {
    expect(withUrlParam(new URLSearchParams("sort=newest"), "sort", "eta_asc", "eta_asc").toString()).toBe("");
    expect(withUrlParam(new URLSearchParams("client=c1"), "client", "", "all").toString()).toBe("");
  });
});
