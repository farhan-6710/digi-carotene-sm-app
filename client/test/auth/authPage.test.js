import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";

import { AuthPage } from "@/pages/auth/AuthPage";
import { AuthContext } from "@/providers/authContext";

const page = vi.hoisted(() => ({ search: "" }));

// Each of these only says that it is on the screen
vi.mock("react-router", () => ({
  Link: () => null,
  Navigate: ({ to }) => `go to ${to}`,
  useSearchParams: () => [new URLSearchParams(page.search)],
}));
vi.mock("@/components/auth/AuthFormCard", () => ({ AuthFormCard: ({ view }) => `${view} form` }));
vi.mock("@/components/auth/AuthSwitchLink", () => ({ AuthSwitchLink: () => null }));
vi.mock("@/components/auth/ProfileLoadError", () => ({ ProfileLoadError: () => "profile error" }));
vi.mock("@/components/auth/Redirect", () => ({ Redirect: ({ to }) => `go to ${to}` }));
vi.mock("@/components/shared/FullPageSpinner", () => ({ FullPageSpinner: () => "spinner" }));
vi.mock("@/components/site/LogoPage", () => ({ LogoPage: ({ children }) => children[0] }));

const LOGIN = "form-type=login";
const RESET = "form-type=reset-password";
const FORGOT = "form-type=forgot-password";

const SIGNED_OUT = { user: null, profile: null, loading: false, homePath: "/user-portal" };
const OPENING_LINK = { ...SIGNED_OUT, loading: true, isOpeningLink: true };
const LOADING = { ...SIGNED_OUT, user: {}, loading: true };
const NOT_LOADED = { ...SIGNED_OUT, user: {}, hasProfileError: true };
const TEAM = { user: {}, profile: {}, loading: false, isTeam: true, homePath: "/team-portal/dashboard" };
// Also someone whose organisation is paused
const NO_PORTAL = { ...SIGNED_OUT, user: {}, profile: {} };

test.each([
  ["signed out", LOGIN, SIGNED_OUT, "login form"],
  ["signed out, without a form in the address", "next=%2Fteam-portal%2Fleads", SIGNED_OUT, "go to /auth?form-type=login&amp;next=%2Fteam-portal%2Fleads"],
  ["while a link from an email opens", RESET, OPENING_LINK, "spinner"],
  ["with an expired link for a new password", RESET, SIGNED_OUT, "go to /auth?form-type=forgot-password"],
  ["with an expired link to sign in", LOGIN, SIGNED_OUT, "login form"],
  ["while the profile loads", LOGIN, LOADING, "spinner"],
  ["when the profile did not load", LOGIN, NOT_LOADED, "profile error"],
  ["signed in", LOGIN, TEAM, "go to /team-portal/dashboard"],
  ["signed in, with a page that was asked for", `${LOGIN}&next=%2Fteam-portal%2Fleads`, TEAM, "go to /team-portal/leads"],
  ["signed in, on another form", FORGOT, TEAM, "go to /team-portal/dashboard"],
  ["signed in without a portal", LOGIN, NO_PORTAL, "go to /user-portal"],
  ["with a link for a new password", RESET, { ...TEAM, isPasswordRecovery: true }, "reset-password form"],
  ["with such a link, before the profile is there", RESET, { ...LOADING, isPasswordRecovery: true }, "reset-password form"],
  ["with such a link, when the profile did not load", RESET, { ...NOT_LOADED, isPasswordRecovery: true }, "reset-password form"],
  ["with such a link, on another form", LOGIN, { ...TEAM, isPasswordRecovery: true }, "reset-password form"],
  ["with such a link, after a reload", RESET, TEAM, "reset-password form"],
  ["with such a link, after a reload while the profile loads", RESET, LOADING, "spinner"],
])("%s", (_name, search, auth, shown) => {
  page.search = search;
  expect(renderToStaticMarkup(createElement(AuthContext.Provider, { value: auth }, createElement(AuthPage)))).toBe(shown);
});
