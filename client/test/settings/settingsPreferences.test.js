import { afterEach, expect, test, vi } from "vitest";

import { readSettings, saveSettings, startsWithCompactSidebar } from "@/utils/settings/settingsPreferences";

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

test("a saved switch wins over its default, and the others keep theirs", () => {
  stubStorage({ [KEY]: '{"compact-sidebar":true,"no-show-alerts":"yes"}' });
  const settings = readSettings();
  expect(settings["compact-sidebar"]).toBe(true);
  expect(settings["no-show-alerts"]).toBe(true);
  expect(settings["anonymized-analytics"]).toBe(false);
  expect(startsWithCompactSidebar()).toBe(true);
});

test("damaged or missing settings give the defaults", () => {
  stubStorage({ [KEY]: "not json" });
  expect(readSettings()["compact-sidebar"]).toBe(false);
  stubStorage({});
  expect(startsWithCompactSidebar()).toBe(false);
});

test("the theme is not saved with the other switches", () => {
  const saved = {};
  stubStorage(saved);
  saveSettings(readSettings());
  expect(JSON.parse(saved[KEY])).not.toHaveProperty("dark-theme");
});
