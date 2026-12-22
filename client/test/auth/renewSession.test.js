import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeBrowser, makeSession } from "./fakeBrowser";

vi.mock("@/services/auth/authService", () => ({ refreshSession: vi.fn() }));

const ENDED = -10;
const AN_HOUR = 3600;

const refusal = (status) => Object.assign(new Error("No"), { status });

// Loads the code again for every test. Called twice in one test, it acts as a second tab
async function openTab() {
  vi.resetModules();
  const { refreshSession } = await import("@/services/auth/authService");
  return { ...(await import("@/lib/axios")), ...(await import("@/lib/session")), refreshSession };
}

describe("renewing the login", () => {
  beforeEach(() => fakeBrowser());

  test("a login that still works is not renewed", async () => {
    const tab = await openTab();
    tab.saveSession(makeSession("old", AN_HOUR));
    expect(await tab.freshToken()).toBe("old-token");
    expect(tab.refreshSession).not.toHaveBeenCalled();
  });

  test("many requests at the same moment share one renewal", async () => {
    const tab = await openTab();
    tab.saveSession(makeSession("old", ENDED));
    tab.refreshSession.mockResolvedValue(makeSession("new", AN_HOUR));
    const tokens = await Promise.all([tab.freshToken(), tab.freshToken(), tab.freshToken()]);
    expect(tokens).toEqual(["new-token", "new-token", "new-token"]);
    expect(tab.refreshSession).toHaveBeenCalledOnce();
  });

  test("two tabs renew once, and both stay signed in", async () => {
    const first = await openTab();
    const second = await openTab();
    first.saveSession(makeSession("old", ENDED));
    first.refreshSession.mockResolvedValue(makeSession("new", AN_HOUR));
    expect(await Promise.all([first.freshToken(), second.freshToken()])).toEqual(["new-token", "new-token"]);
    expect(first.refreshSession).toHaveBeenCalledOnce(); // both tabs share this mock
  });

  test("a refused renewal signs out", async () => {
    const tab = await openTab();
    tab.saveSession(makeSession("old", ENDED));
    tab.refreshSession.mockRejectedValue(refusal(400));
    expect(await tab.freshToken()).toBeNull();
    expect(tab.getSession()).toBeNull();
  });

  test("no connection, too many requests or a server fault keeps the login", async () => {
    const tab = await openTab();
    tab.saveSession(makeSession("old", ENDED));
    for (const status of [undefined, 429, 500, 503]) {
      tab.refreshSession.mockRejectedValueOnce(refusal(status));
      await expect(tab.freshToken()).rejects.toThrow();
      expect(tab.getSession().refresh_token).toBe("old-refresh");
    }
    tab.refreshSession.mockResolvedValue(makeSession("new", AN_HOUR));
    expect(await tab.freshToken()).toBe("new-token");
  });

  test("signing out during a renewal stays signed out", async () => {
    const tab = await openTab();
    tab.saveSession(makeSession("old", ENDED));
    tab.refreshSession.mockImplementation(async () => {
      tab.clearSession();
      return makeSession("new", AN_HOUR);
    });
    expect(await tab.freshToken()).toBeNull();
  });
});
