import { describe, expect, test } from "vitest";

import { filterSidebarLinks, flattenSidebarLinks } from "@/utils/layout/headerSearchUtils";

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

describe("flattenSidebarLinks", () => {
  test("replaces groups with their sub-links and keeps the group icon", () => {
    expect(flattenSidebarLinks(nav)).toEqual([
      { label: "Dashboard", to: "/d", icon: "dashboard" },
      { label: "SM projects", to: "/p/sm", icon: "projects" },
      { label: "Dev projects", to: "/p/dev", icon: "projects" },
    ]);
  });
});

describe("filterSidebarLinks", () => {
  const entries = flattenSidebarLinks(nav);

  test("returns everything for a blank query", () => {
    expect(filterSidebarLinks(entries, "  ")).toBe(entries);
  });

  test("matches labels case-insensitively", () => {
    expect(filterSidebarLinks(entries, " PROJ ").map((e) => e.to)).toEqual(["/p/sm", "/p/dev"]);
  });
});
