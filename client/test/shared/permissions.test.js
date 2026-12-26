import { expect, test } from "vitest";

import { SCREENS } from "@/constants/shared/permissions";
import { can, getScope } from "@/utils/shared/permissions";

const designer = {
  is_admin: false,
  permissions: { projects: { read: "own", update: "own", create: "all" }, leads: { read: "all", update: "own" }, posts: { create: "all" } },
};

test("an admin may do everything, someone without a role nothing", () => {
  expect(can({ is_admin: true, permissions: {} }, "team.read")).toBe(true);
  for (const access of [null, undefined, { is_admin: false, permissions: {} }]) expect(can(access, "tasks.read")).toBe(false);
});

test("own is only for records they created, and for leads those they own", () => {
  expect(can(designer, "projects.update")).toBe(true);
  expect(can(designer, "projects.update", { created_by: "me" }, "me")).toBe(true);
  expect(can(designer, "projects.update", { created_by: "other" }, "me")).toBe(false);
  expect(can(designer, "projects.update", { created_by: null }, null)).toBe(false);
  expect(can(designer, "leads.update", { owner_id: "me", created_by: "other" }, "me")).toBe(true);
});

test("a record that was sent may be read, and nothing works on a screen without read", () => {
  expect(can(designer, "projects.read", { created_by: "other" }, "me")).toBe(true);
  expect(can(designer, "posts.create")).toBe(false);
  expect(getScope(designer, "projects.delete")).toBe(null);
});

test("every screen can be read, which is what shows it", () => {
  expect(SCREENS.every(({ actions }) => actions[0].id === "read")).toBe(true);
});
