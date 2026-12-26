import { describe, expect, test } from "vitest";

import { findRoleProblem } from "../controllers/rolesController";
import { can, getScope } from "../lib/permissions";
import { memberWith, ROLES } from "./roles";

const member = { id: "me", is_admin: false, permissions: { posts: { read: "own", update: "own", create: "all" }, leads: { read: "all", update: "own" }, clients: { update: "all" } } };

describe("what a role allows", () => {
  test("everything for an admin, whatever the role has saved", () => {
    expect(getScope({ id: "a", is_admin: true, permissions: {} }, "leads.delete")).toBe("all");
    expect(can({ id: "a", is_admin: true, permissions: {} }, "clients.update", { created_by: "x" })).toBe(true);
  });

  test("only what it names, and nothing on a screen that it may not read", () => {
    expect(getScope(member, "posts.read")).toBe("own");
    expect(getScope(member, "posts.delete")).toBeNull();
    expect(getScope(member, "team.read")).toBeNull();
    expect(getScope(member, "clients.update")).toBeNull();
    expect(can(member, "clients.update")).toBe(false);
  });

  test("nothing for someone without a role or outside the team", () => {
    expect(can({ id: "me", is_admin: false, permissions: {} }, "posts.read")).toBe(false);
    expect(can(null, "posts.read")).toBe(false);
  });

  test("with \"own\" only the records they created, and the leads they own", () => {
    expect(can(member, "posts.update")).toBe(true);
    expect(can(member, "posts.update", { created_by: "me" })).toBe(true);
    expect(can(member, "posts.update", { created_by: "other" })).toBe(false);
    expect(can(member, "posts.update", { created_by: null })).toBe(false);
    expect(can(member, "leads.update", { owner_id: "me", created_by: "other" })).toBe(true);
    expect(can(member, "leads.update", { owner_id: "other", created_by: "me" })).toBe(false);
    expect(can(member, "posts.create", { created_by: "other" })).toBe(true);
  });
});

test("the roles of day one can be saved like any other, and only one is the Admin role", () => {
  expect(Object.keys(ROLES)).toEqual(["Admin", "Manager", "SM Executive", "Editor/Designer", "Sales Manager", "Sales Executive"]);
  for (const [name, { permissions }] of Object.entries(ROLES)) expect(findRoleProblem({ name, permissions })).toBeNull();
  expect(Object.values(ROLES).filter((role) => role.is_admin)).toHaveLength(1);
  expect(() => memberWith("me", "Owner")).toThrow();
});
