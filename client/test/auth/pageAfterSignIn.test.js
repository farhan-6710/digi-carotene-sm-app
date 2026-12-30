import { describe, expect, test } from "vitest";

import { getPageAfterSignIn } from "@/utils/auth/pageAfterSignIn";

const base = { homePath: "/home", isTeam: false, isClient: false };

describe("getPageAfterSignIn", () => {
  test("falls back to home when nothing was requested", () => {
    expect(getPageAfterSignIn({ ...base, requestedPath: undefined })).toBe("/home");
  });

  test("returns a team path for team users only", () => {
    const requestedPath = "/team-portal/tasks";
    expect(getPageAfterSignIn({ ...base, requestedPath, isTeam: true })).toBe(requestedPath);
    expect(getPageAfterSignIn({ ...base, requestedPath, isClient: true })).toBe("/home");
  });

  test("only someone without a portal may create an organisation", () => {
    const requestedPath = "/create-organisation";
    expect(getPageAfterSignIn({ ...base, requestedPath })).toBe(requestedPath);
    expect(getPageAfterSignIn({ ...base, requestedPath, isTeam: true })).toBe("/home");
    expect(getPageAfterSignIn({ ...base, requestedPath, isClient: true })).toBe("/home");
  });

  test("returns a client path for client users only", () => {
    const requestedPath = "/client-portal/posts";
    expect(getPageAfterSignIn({ ...base, requestedPath, isClient: true })).toBe(requestedPath);
    expect(getPageAfterSignIn({ ...base, requestedPath, isTeam: true })).toBe("/home");
  });
});
