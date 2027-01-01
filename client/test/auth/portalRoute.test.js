import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";

import { PortalRoute } from "@/components/auth/PortalRoute";
import { AuthContext } from "@/providers/authContext";

const page = vi.hoisted(() => ({ onlyAppOwner: false }));

// Each of these only says that it is on the screen
vi.mock("react-router", () => ({
  Outlet: () => "the page",
  useLocation: () => ({ pathname: "/leads", search: "" }),
  useMatches: () => [{ handle: { onlyAppOwner: page.onlyAppOwner } }],
}));
vi.mock("@/components/auth/ProfileLoadError", () => ({ ProfileLoadError: () => "profile error" }));
vi.mock("@/components/auth/Redirect", () => ({ Redirect: ({ to }) => `go to ${to}` }));
vi.mock("@/components/shared/FullPageSpinner", () => ({ FullPageSpinner: () => "spinner" }));
vi.mock("@/pages/NotFoundPage", () => ({ NotFoundPage: () => "not found" }));
vi.mock("@/utils/auth/authUrlParams", () => ({ buildLoginRedirect: (path) => `login from ${path}` }));

const SIGNED_IN = { user: {}, profile: {}, homePath: "home" };
const TEAM = { ...SIGNED_IN, isTeam: true };
const CLIENT = { ...SIGNED_IN, isClient: true };

beforeEach(() => {
  page.onlyAppOwner = false;
});

const open = (portal, auth) =>
  renderToStaticMarkup(createElement(AuthContext.Provider, { value: auth }, createElement(PortalRoute, { portal })));

test.each([
  ["the team portal to the team", "team", TEAM, "the page"],
  ["the client portal to a client", "client", CLIENT, "the page"],
  ["the pages without a portal to who has no access yet", "none", SIGNED_IN, "the page"],
  ["the team portal to who is in the team and a client", "team", { ...TEAM, isClient: true }, "the page"],
  ["not the client portal to who is in the team and a client", "client", { ...TEAM, isClient: true }, "go to home"],
  ["not the team portal to a client", "team", CLIENT, "go to home"],
  ["not the client portal to the team", "client", TEAM, "go to home"],
  ["not the team portal to who has no access yet", "team", SIGNED_IN, "go to home"],
  ["not the pages without a portal to the team", "none", TEAM, "go to home"],
])("opens %s", (_name, portal, auth, shown) => {
  expect(open(portal, auth)).toBe(shown);
});

test("first waits, then says that the profile did not load, then asks to sign in", () => {
  expect(open("team", { loading: true, hasProfileError: true })).toBe("spinner");
  expect(open("team", { user: {}, hasProfileError: true })).toBe("profile error");
  expect(open("team", { user: null })).toBe("go to login from /leads");
  expect(open("team", { user: {}, profile: null })).toBe("go to login from /leads");
});

test("a page of the app owner does not exist for others, also when they are not signed in", () => {
  page.onlyAppOwner = true;
  expect(open("team", TEAM)).toBe("not found");
  expect(open("team", { user: null })).toBe("not found");
  expect(open("team", { ...TEAM, isAppOwner: true })).toBe("the page");
});
