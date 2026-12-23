import { afterEach, expect, test, vi } from "vitest";

import { saveCompactSidebar, startsWithCompactSidebar } from "@/utils/settings/settingsPreferences";

const KEY = "digi-carotene.settings.toggles.v1";

function stubStorage(saved) {
  vi.stubGlobal("localStorage", {
    getItem: (key) => saved[key] ?? null,
    setItem: (key, value) => {
      saved[key] = value;
    },
  });
}

afterEach(() => vi.unstubAllGlobals());

test("the sidebar choice is kept, also one saved next to the old switches", () => {
  stubStorage({ [KEY]: '{"compact-sidebar":true,"no-show-alerts":true}' });
  expect(startsWithCompactSidebar()).toBe(true);
  saveCompactSidebar(false);
  expect(startsWithCompactSidebar()).toBe(false);
  saveCompactSidebar(true);
  expect(startsWithCompactSidebar()).toBe(true);
});

test("damaged or missing settings start with the full sidebar", () => {
  stubStorage({ [KEY]: "not json" });
  expect(startsWithCompactSidebar()).toBe(false);
  stubStorage({});
  expect(startsWithCompactSidebar()).toBe(false);
});
