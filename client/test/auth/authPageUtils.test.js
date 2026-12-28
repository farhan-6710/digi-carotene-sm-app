import { describe, expect, test } from "vitest";

import { isAuthFormType, resolveAuthRedirectPath } from "@/utils/auth/authPageUtils";

const base = { homePath: "/home", isTeam: false, isClient: false };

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

describe("resolveAuthRedirectPath", () => {
  test("falls back to home when nothing was requested", () => {
    expect(resolveAuthRedirectPath({ ...base, requestedPath: undefined })).toBe("/home");
  });

  test("returns a team path for team users only", () => {
    const requestedPath = "/team-portal/tasks";
    expect(resolveAuthRedirectPath({ ...base, requestedPath, isTeam: true })).toBe(requestedPath);
    expect(resolveAuthRedirectPath({ ...base, requestedPath, isClient: true })).toBe("/home");
  });

  test("only someone without a portal may create an organisation", () => {
    const requestedPath = "/create-organisation";
    expect(resolveAuthRedirectPath({ ...base, requestedPath })).toBe(requestedPath);
    expect(resolveAuthRedirectPath({ ...base, requestedPath, isTeam: true })).toBe("/home");
    expect(resolveAuthRedirectPath({ ...base, requestedPath, isClient: true })).toBe("/home");
  });

  test("returns a client path for client users only", () => {
    const requestedPath = "/client-portal/posts";
    expect(resolveAuthRedirectPath({ ...base, requestedPath, isClient: true })).toBe(requestedPath);
    expect(resolveAuthRedirectPath({ ...base, requestedPath, isTeam: true })).toBe("/home");
  });
});
