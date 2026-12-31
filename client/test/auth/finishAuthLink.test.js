import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeBrowser, makeSession } from "./fakeBrowser";

vi.mock("@/services/auth/authService", () => ({ exchangeCode: vi.fn(), refreshSession: vi.fn() }));

const RESET_PAGE = "http://localhost:5173/auth?form-type=reset-password";
const TOKENS = "access_token=link&refresh_token=link-refresh&expires_in=3600&token_type=bearer";

// Opens the app with this address
async function openApp(address) {
  fakeBrowser(address);
  vi.resetModules();
  const service = await import("@/services/auth/authService");
  service.refreshSession.mockResolvedValue(makeSession("link", 3600));
  service.exchangeCode.mockResolvedValue(makeSession("google", 3600));
  return { ...(await import("@/utils/auth/finishAuthLink")), ...(await import("@/lib/session")), ...service };
}

describe("finishAuthLink", () => {
  beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));

  test("a reset link signs in, asks for a new password and leaves the address", async () => {
    const app = await openApp(`${RESET_PAGE}#${TOKENS}&type=recovery`);
    expect(app.hasAuthLink()).toBe(true);
    const finishing = app.finishAuthLink();
    expect(window.location.href).toBe(RESET_PAGE); // at once, before the server answers
    expect(await finishing).toEqual({ isRecovery: true, error: null });
    expect(app.refreshSession).toHaveBeenCalledWith({ refresh_token: "link-refresh" });
    expect(app.getSession().access_token).toBe("link-token");
  });

  test("a sign-up or invite link signs in without asking for a password", async () => {
    const app = await openApp(`http://localhost:5173/auth?form-type=login#${TOKENS}&type=signup`);
    expect(await app.finishAuthLink()).toEqual({ isRecovery: false, error: null });
    expect(app.getSession()).not.toBeNull();
  });

  test("an expired or used link says so, signs nobody in and keeps who was signed in", async () => {
    const app = await openApp(`${RESET_PAGE}#error=access_denied&error_code=otp_expired&error_description=Expired`);
    app.saveSession(makeSession("before", 3600));
    expect(app.hasAuthLink()).toBe(true);
    const { isRecovery, error } = await app.finishAuthLink();
    expect(isRecovery).toBe(false);
    expect(error.message).toBe("This link is too old or was already used. Sign in, or ask for a new one.");
    expect(window.location.href).toBe(RESET_PAGE); // a reload does not say it again
    expect(app.refreshSession).not.toHaveBeenCalled();
    expect(app.getSession().access_token).toBe("before-token");
  });

  test("another error in the address is not taken for an expired link", async () => {
    const app = await openApp(`${RESET_PAGE}#error=access_denied&error_description=Cancelled`);
    expect(app.hasAuthLink()).toBe(false);
    expect(await app.finishAuthLink()).toEqual({ isRecovery: false, error: null });
  });

  test("a link comes back into the address only when the server could not be reached", async () => {
    const address = `${RESET_PAGE}#${TOKENS}&type=recovery`;
    const offline = await openApp(address);
    offline.refreshSession.mockRejectedValue(new Error("No connection"));
    expect((await offline.finishAuthLink()).isRecovery).toBe(false);
    expect(window.location.href).toBe(address);

    const used = await openApp(address);
    used.refreshSession.mockRejectedValue(Object.assign(new Error("Used"), { status: 400 }));
    await used.finishAuthLink();
    expect(window.location.href).toBe(RESET_PAGE);
  });

  test("a Google code works once, and only in the browser that started the sign-in", async () => {
    const callback = "http://localhost:5173/auth/oauth-callback?next=%2Fauth&code=abc";
    const stranger = await openApp(callback);
    expect(stranger.hasAuthLink()).toBe(false);

    const app = await openApp(callback);
    app.saveCodeVerifier("secret");
    await Promise.all([app.finishAuthLink(), app.finishAuthLink()]);
    expect(app.exchangeCode).toHaveBeenCalledOnce();
    expect(app.exchangeCode).toHaveBeenCalledWith({ code: "abc", code_verifier: "secret" });
    expect(app.getCodeVerifier()).toBeNull();
    expect(window.location.href).not.toContain("code=");
  });

  test("a code for the desktop app stays in the address of the bridge page", async () => {
    const bridge = "http://localhost:5173/auth/desktop-oauth-bridge?code=abc";
    const app = await openApp(bridge);
    app.saveCodeVerifier("secret of another sign-in");
    expect(app.hasAuthLink()).toBe(false);
    await app.finishAuthLink();
    expect(app.exchangeCode).not.toHaveBeenCalled();
    expect(window.location.href).toBe(bridge);
  });
});
