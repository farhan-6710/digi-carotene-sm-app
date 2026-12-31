import { describe, expect, test } from "vitest";

import { buildDesktopSignInLink, readDesktopSignInLink } from "@/utils/auth/desktopSignInLink";

describe("the link that brings the code from Google to the desktop app", () => {
  test("opens only our app and arrives with the same code", () => {
    const link = buildDesktopSignInLink("a+b/c&d=e?f");
    expect(link.startsWith("digicarotene://auth/callback?code=")).toBe(true);
    expect(readDesktopSignInLink(link)).toBe("a+b/c&d=e?f");
  });

  test("another link, or one without a code, gives nothing", () => {
    expect(readDesktopSignInLink("digicarotene://auth/callback")).toBeNull();
    expect(readDesktopSignInLink("digicarotene://auth/callback?error=access_denied")).toBeNull();
    expect(readDesktopSignInLink("digicarotene://auth/callback-other?code=abc")).toBeNull();
    expect(readDesktopSignInLink("https://digicarotene.in/auth?code=abc")).toBeNull();
  });
});
