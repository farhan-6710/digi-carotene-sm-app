import { afterEach, expect, test, vi } from "vitest";

import { getSiteOrigin } from "@/utils/shared/platform";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("links that others open go to the website only from the installed desktop app", () => {
  vi.stubEnv("PROD", true);
  vi.stubGlobal("window", { location: { origin: "https://preview.example.com" } });
  expect(getSiteOrigin()).toBe("https://preview.example.com");

  vi.stubGlobal("isTauri", true);
  expect(getSiteOrigin()).toBe("https://digicarotene.in");

  vi.stubEnv("PROD", false); // tauri:dev, with the local server
  expect(getSiteOrigin()).toBe("https://preview.example.com");
});
