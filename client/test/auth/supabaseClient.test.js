import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeBrowser, makeSession } from "./fakeBrowser";

vi.mock("@/services/auth/authService", () => ({ refreshSession: vi.fn() }));

const AN_HOUR = 3600;
let calls;

async function openTab() {
  const { refreshSession } = await import("@/services/auth/authService");
  const session = await import("@/lib/session");
  return { ...session, refreshSession, ...(await import("@/services/supabaseClient")) };
}

describe("the Supabase bridge", () => {
  beforeEach(() => {
    vi.resetModules();
    fakeBrowser();
    window.__APP_CONFIG__ = { supabaseUrl: "https://supabase.test", supabasePublishableKey: "public-key" };
    calls = [];
    vi.stubGlobal("fetch", async (_url, { headers }) => {
      calls.push(headers.get("Authorization"));
      return Response.json([]);
    });
  });

  test("a guest reads with the public key, so shared pages work without a login", async () => {
    const { supabase } = await openTab();
    await supabase.rpc("fetch_shared_project", { p_token: "x" });
    expect(calls).toEqual(["Bearer public-key"]);
  });

  test("a signed-in user reads with their login, renewed first when it has ended", async () => {
    const tab = await openTab();
    tab.refreshSession.mockResolvedValue(makeSession("new", AN_HOUR));
    tab.saveSession(makeSession("old", -10));
    await Promise.all([tab.supabase.from("posts").select(), tab.supabase.from("tasks").select()]);
    expect(calls).toEqual(["Bearer new-token", "Bearer new-token"]);
    expect(tab.refreshSession).toHaveBeenCalledOnce();
  });

  test("live updates follow every new token, also when only the heartbeat runs", async () => {
    const tab = await openTab();
    const liveToken = () => tab.supabase.realtime.accessTokenValue;
    tab.saveSession(makeSession("first", AN_HOUR));
    await vi.waitFor(() => expect(liveToken()).toBe("first-token"));

    // The login runs out while the page is idle: the heartbeat renews it
    tab.refreshSession.mockResolvedValue(makeSession("second", AN_HOUR));
    const later = vi.spyOn(Date, "now").mockReturnValue(Date.now() + AN_HOUR * 1000);
    tab.supabase.realtime.heartbeatCallback("sent");
    await vi.waitFor(() => expect(liveToken()).toBe("second-token"));
    later.mockRestore();

    tab.clearSession();
    await vi.waitFor(() => expect(liveToken()).toBeNull());
  });
});
