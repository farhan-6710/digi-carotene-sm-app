import { describe, expect, test } from "vitest";

import { buildLoginRedirect, safeNextPath } from "@/utils/auth/authUrlParams";

describe("deep links", () => {
  test("a signed-out visit asks to sign in and remembers the page", () => {
    expect(buildLoginRedirect("/team-portal/tasks", "?view=list")).toBe(
      "/auth?form-type=login&next=%2Fteam-portal%2Ftasks%3Fview%3Dlist",
    );
  });

  test("only pages of this site may be opened after signing in", () => {
    expect(safeNextPath("/team-portal/tasks")).toBe("/team-portal/tasks");
    expect(safeNextPath("//example.com")).toBeNull();
    expect(safeNextPath("https://example.com")).toBeNull();
  });
});
