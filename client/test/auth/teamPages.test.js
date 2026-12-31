import { matchRoutes } from "react-router";
import { describe, expect, test } from "vitest";

import { teamRoutes } from "@/app/routes/teamRoutes";
import { PermissionRoute } from "@/components/auth/PermissionRoute";
import { TEAM_SEARCH_PAGES } from "@/constants/layout/teamSearchPages";
import { TEAM_SIDEBAR } from "@/constants/layout/teamSidebar";
import { SCREENS } from "@/constants/roles/roleScreens";
import { getHomePath } from "@/utils/auth/homePath";
import { can } from "@/utils/shared/permissions";

import { ROLES } from "./sampleRoles";

const OPEN_FOR_EVERYONE = ["", "tasks/to-dos", "settings/general", "notifications", "account"].map((page) => `/team-portal/${page}`);

// What the address asks for: { permission }, { onlyAdmin } or { onlyAppOwner }, and null when it is open for the whole team.
// PermissionRoute checks it, so it stands above every page
function neededFor(path) {
  const matches = matchRoutes([teamRoutes], path);
  expect(matches, path).not.toBeNull();
  expect(matches.some(({ route }) => route.element?.type === PermissionRoute), path).toBe(true);
  return matches.find(({ route }) => route.handle)?.route.handle ?? null;
}

function opens(access, path) {
  const needed = neededFor(path);
  if (!needed) return true;
  return needed.onlyAdmin ? access.is_admin : can(access, needed.permission);
}

const homeOf = (access) => getHomePath({ role: "team", team_member_id: "me", client_id: null, access });

// Every address of the team portal, with "1" for each id
function pathsOf(route, parent = "") {
  const path = [parent, route.path].filter(Boolean).join("/");
  return route.children ? route.children.flatMap((child) => pathsOf(child, path)) : [path.replace(/:\w+/g, "1")];
}
const ALL_PATHS = pathsOf(teamRoutes);

describe("the pages of the team portal", () => {
  test("only the account, general settings, notifications and to-dos are open without a permission", () => {
    const open = ALL_PATHS.filter((path) => !neededFor(path));
    expect(open.sort()).toEqual(OPEN_FOR_EVERYONE.map((path) => path.replace(/\/$/, "")).sort());
  });

  test("a page asks for a permission that exists", () => {
    const known = SCREENS.flatMap(({ id, actions }) => actions.map((action) => `${id}.${action.id}`));
    const asked = ALL_PATHS.map(neededFor).filter((needed) => needed?.permission);
    for (const { permission } of asked) expect(known).toContain(permission);
  });

  test.each([
    ["tasks/12", "tasks.read"],
    ["tasks/12/subtasks/3", "tasks.read"],
    ["posts/add", "posts.create"],
    ["posts/12", "posts.read"],
    ["shoots", "shoots.read"],
    ["projects/development/4", "projects.read"],
    ["social-media/posts/4", "results.read"],
    ["ads/1/adsets/2/ads/3/learning", "results.read"],
    ["settings/connected-accounts", "results.read"],
    ["analytics-reports/sales", "leads.read"],
    ["analytics-reports/client-report", "reports.read"],
    ["team/4", "team.read"],
  ])("%s needs %s", (page, permission) => {
    expect(neededFor(`/team-portal/${page}`)).toEqual({ permission });
  });

  test.each(["settings/roles", "settings/organisation"])("%s is only for admins", (page) => {
    expect(neededFor(`/team-portal/${page}`)).toEqual({ onlyAdmin: true });
    expect(opens(ROLES.admin, `/team-portal/${page}`)).toBe(true);
    expect(opens(ROLES.sales, `/team-portal/${page}`)).toBe(false);
  });

  test("the list of all organisations is the only page for the owner of the app", () => {
    expect(ALL_PATHS.filter((path) => neededFor(path)?.onlyAppOwner)).toEqual(["/team-portal/organisations"]);
  });

  test("the sidebar and the search ask for the same permission as the page they open", () => {
    for (const link of [...TEAM_SIDEBAR.flatMap((group) => group.links), ...TEAM_SEARCH_PAGES]) {
      const needed = neededFor(link.to);
      expect(link.needs, link.label).toBe(needed?.permission);
      expect(Boolean(link.onlyAdmin), link.label).toBe(Boolean(needed?.onlyAdmin));
      expect(Boolean(link.onlyAppOwner), link.label).toBe(Boolean(needed?.onlyAppOwner));
    }
  });
});

describe("the home page", () => {
  test.each([
    ["admin", "dashboard"],
    ["designer", "dashboard"],
    ["sales", "tasks"],
    ["onlyMeetings", "follow-ups"],
    ["onlyAuditLog", "account"],
    ["createWithoutRead", "account"],
    ["empty", "account"],
    ["noRole", "account"],
  ])("%s starts on %s", (role, page) => {
    expect(homeOf(ROLES[role])).toBe(`/team-portal/${page}`);
  });

  test("a closed page leads to a home page that is open, so nobody is sent around in circles", () => {
    for (const [name, access] of Object.entries(ROLES)) expect(opens(access, homeOf(access)), name).toBe(true);
    expect(opens(null, homeOf(null))).toBe(true);
  });

  test("a client, someone without a portal and a guest keep theirs", () => {
    expect(getHomePath({ role: "client", client_id: "c", team_member_id: null, access: null })).toBe("/client-portal/home");
    expect(getHomePath({ role: "user", client_id: null, team_member_id: null, access: null })).toBe("/user-portal");
    expect(getHomePath(null)).toBe("/user-portal");
  });

  test("nobody of a paused organisation has a portal", () => {
    const paused = { role: "user", client_id: null, team_member_id: null, access: null, organisation: null, is_organisation_paused: true };
    expect(getHomePath(paused)).toBe("/user-portal");
  });
});
