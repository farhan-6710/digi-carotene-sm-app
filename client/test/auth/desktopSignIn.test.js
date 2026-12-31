import { beforeEach, expect, test, vi } from "vitest";

import { fakeBrowser, makeSession } from "./fakeBrowser";

vi.mock("@tauri-apps/plugin-deep-link", () => ({ getCurrent: vi.fn(), onOpenUrl: vi.fn() }));
vi.mock("@tauri-apps/plugin-opener", () => ({ openUrl: vi.fn() }));
vi.mock("@/services/auth/authService", () => ({ exchangeCode: vi.fn(), startGoogleLogin: vi.fn() }));
vi.mock("@/utils/shared/showToast", () => ({ showToast: vi.fn() }));

const LINK = "digicarotene://auth/callback?code=abc";

// Starts the desktop app. openedWith: the links that opened it
async function openApp({ codeVerifier, openedWith = null }) {
  const session = await import("@/lib/session");
  const service = await import("@/services/auth/authService");
  const { getCurrent, onOpenUrl } = await import("@tauri-apps/plugin-deep-link");
  if (codeVerifier) session.saveCodeVerifier(codeVerifier);
  service.exchangeCode.mockResolvedValue(makeSession("google", 3600));
  getCurrent.mockResolvedValue(openedWith);
  await (await import("@/utils/auth/desktopSignIn")).listenForSignInLinks();
  return { ...session, ...service, openLink: (link) => onOpenUrl.mock.calls[0][0]([link]) };
}

beforeEach(() => {
  fakeBrowser();
  vi.clearAllMocks();
});

test("a link signs in once, also when it arrives twice", async () => {
  const app = await openApp({ codeVerifier: "secret", openedWith: [LINK] });
  app.openLink(LINK);
  await vi.waitFor(() => expect(app.getSession().access_token).toBe("google-token"));
  expect(app.exchangeCode).toHaveBeenCalledOnce();
  expect(app.exchangeCode).toHaveBeenCalledWith({ code: "abc", code_verifier: "secret" });
});

test("a link is ignored when this app did not start the sign-in", async () => {
  const app = await openApp({ codeVerifier: null });
  app.openLink(LINK);
  expect(app.exchangeCode).not.toHaveBeenCalled();
});

test("a link that does not work signs nobody in and says so", async () => {
  const { showToast } = await import("@/utils/shared/showToast");
  const app = await openApp({ codeVerifier: "secret" });
  app.exchangeCode.mockRejectedValue(new Error("invalid flow state"));
  app.openLink(LINK);
  await vi.waitFor(() => expect(showToast).toHaveBeenCalledWith("error", "Signing in with Google did not work. Try again."));
  expect(app.getSession()).toBeNull();
});
