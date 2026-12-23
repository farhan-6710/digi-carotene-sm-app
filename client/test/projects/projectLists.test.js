import { expect, test } from "vitest";

import { nextPostsFirst } from "@/utils/projects/nextPostsFirst";
import { filterProjectsByStatus, getProjectStatus } from "@/utils/projects/projectStatus";

test("a project has its own status, or active and inactive", () => {
  expect(getProjectStatus({ status: "completed", is_active: false })).toBe("completed");
  expect(getProjectStatus({ is_active: true })).toBe("active");
  expect(getProjectStatus({ is_active: false })).toBe("inactive");
  expect(getProjectStatus({})).toBeNull();
});

test("the filter keeps one status, and All shows the active projects first", () => {
  const projects = [{ id: 1, status: "completed" }, { id: 2, is_active: false }, { id: 3, is_active: true }];
  expect(filterProjectsByStatus(projects, "inactive").map(({ id }) => id)).toEqual([2]);
  expect(filterProjectsByStatus(projects, "all").map(({ id }) => id)).toEqual([3, 2, 1]);
});

test("the next post is on top, and the posted ones come last", () => {
  const post = (to_be_posted_date, status) => ({ to_be_posted_date, status });
  const days = nextPostsFirst([
    post("2026-12-20", "editing"),
    post("2026-12-01", "posted"),
    post("2026-12-09", "posted"),
    post("2026-12-10", "scheduled"),
  ]).map((item) => item.to_be_posted_date);
  expect(days).toEqual(["2026-12-10", "2026-12-20", "2026-12-09", "2026-12-01"]);
});
