import { describe, expect, test } from "vitest";

import { filterShellNavEntries, flattenShellNav } from "@/shared/utils/shellNavSearchUtils";

const nav = [
  { label: "Dashboard", to: "/d", icon: "dashboard" },
  {
    label: "Projects",
    to: "/p",
    icon: "projects",
    children: [
      { label: "SM projects", to: "/p/sm" },
      { label: "Dev projects", to: "/p/dev" },
    ],
  },
];

describe("flattenShellNav", () => {
  test("replaces groups with their sub-links and keeps the group icon", () => {
    expect(flattenShellNav(nav)).toEqual([
      { label: "Dashboard", to: "/d", icon: "dashboard" },
      { label: "SM projects", to: "/p/sm", icon: "projects" },
      { label: "Dev projects", to: "/p/dev", icon: "projects" },
    ]);
  });
});

describe("filterShellNavEntries", () => {
  const entries = flattenShellNav(nav);

  test("returns everything for a blank query", () => {
    expect(filterShellNavEntries(entries, "  ")).toBe(entries);
  });

  test("matches labels case-insensitively", () => {
    expect(filterShellNavEntries(entries, " PROJ ").map((e) => e.to)).toEqual(["/p/sm", "/p/dev"]);
  });
});
