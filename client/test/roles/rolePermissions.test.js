import { expect, test } from "vitest";

import { SCREENS } from "@/constants/shared/permissions";
import { allowAllScreens, allowEverything, cleanPermissions, describeRole } from "@/utils/roles/rolePermissions";

const describe = (permissions) => describeRole({ is_admin: false, permissions }).replaceAll("\u00a0", " ");

test("a new role may do everything on every screen", () => {
  const permissions = allowAllScreens();
  expect(Object.keys(permissions)).toEqual(SCREENS.map((screen) => screen.id));
  expect(permissions.projects).toEqual({ read: "all", create: "all", update: "all", delete: "all", socials: "all" });
  expect(cleanPermissions(permissions)).toEqual(permissions);
});

test("a saved role keeps its choices", () => {
  const permissions = { projects: { read: "own", create: "all", update: "own" }, reports: { read: "all" } };
  expect(cleanPermissions(permissions)).toEqual(permissions);
});

test("a screen that is off saves nothing, and starts with everything when it is turned on again", () => {
  const tasks = SCREENS.find((screen) => screen.id === "tasks");
  expect(cleanPermissions({ tasks: undefined, shoots: { update: "all" } })).toEqual({});
  expect(cleanPermissions({ tasks: allowEverything(tasks) })).toEqual({
    tasks: { read: "all", create: "all", update: "all", delete: "all" },
  });
});

test("an action that is off is left out", () => {
  const saved = cleanPermissions({ tasks: { read: "all", create: undefined } });
  expect(JSON.stringify(saved)).toBe('{"tasks":{"read":"all"}}');
});

test("names that no longer exist are dropped, and own without a choice becomes on", () => {
  const permissions = { oldScreen: { read: "all" }, shoots: { read: "own", oldAction: "all" } };
  expect(cleanPermissions(permissions)).toEqual({ shoots: { read: "all" } });
});

test("turning something off and on again is not a change", () => {
  const saved = cleanPermissions({ dashboard: { read: "all" }, team: { read: "all" } });
  const again = cleanPermissions({ team: { read: "all" }, dashboard: { read: "all" } });
  expect(JSON.stringify(again)).toBe(JSON.stringify(saved));
});

test("the short text names what a role opens, and what only for own work", () => {
  expect(describe({ dashboard: { read: "all" }, shoots: { read: "all" }, tasks: { read: "own" } })).toBe(
    "Opens Dashboard · Shoots. Own work only: Tasks.",
  );
  expect(describe({ tasks: { read: "own" } })).toBe("Own work only: Tasks.");
  expect(describe(allowAllScreens())).toBe("Opens every screen.");
  expect(describe({})).toBe("Opens nothing yet.");
  expect(describeRole({ is_admin: true, permissions: {} })).toBe("May see and change everything.");
});
