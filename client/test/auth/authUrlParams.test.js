import { describe, expect, test } from "vitest";

import { buildAuthUrl, buildLoginRedirect, isAuthFormType, safeNextPath } from "@/utils/auth/authUrlParams";

describe("isAuthFormType", () => {
  test("accepts known form types", () => {
    expect(isAuthFormType("login")).toBe(true);
    expect(isAuthFormType("reset-password")).toBe(true);
  });

  test("rejects null and unknown values", () => {
    expect(isAuthFormType(null)).toBe(false);
    expect(isAuthFormType("admin")).toBe(false);
  });
});

describe("deep links", () => {
  test("a signed-out visit asks to sign in and remembers the page", () => {
    expect(buildLoginRedirect("/team-portal/tasks", "?view=list")).toBe(
      "/auth?form-type=login&next=%2Fteam-portal%2Ftasks%3Fview%3Dlist",
    );
  });

  test("the page to open after signing in is in the address, so it also works on another device", () => {
    const address = buildAuthUrl("login", "/create-organisation");
    expect(address).toBe("/auth?form-type=login&next=%2Fcreate-organisation");
    expect(safeNextPath(new URLSearchParams(address.split("?")[1]).get("next"))).toBe("/create-organisation");
    expect(buildAuthUrl("signup", null)).toBe("/auth?form-type=signup");
  });

  test("only pages of this site may be opened after signing in", () => {
    expect(safeNextPath("/team-portal/tasks")).toBe("/team-portal/tasks");
    expect(safeNextPath("//example.com")).toBeNull();
    expect(safeNextPath("https://example.com")).toBeNull();
  });
});
