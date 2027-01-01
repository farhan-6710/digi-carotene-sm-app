import { expect, test } from "vitest";

import { isOwnProject } from "@/utils/projects/isOwnProject";

const project = { manager_id: "manager", created_by: "creator", team_member_ids: ["member"] };

test("a project belongs to who manages it, created it or works on it", () => {
  for (const person of ["manager", "creator", "member"]) expect(isOwnProject(project, person)).toBe(true);
  expect(isOwnProject(project, "someone else")).toBe(false);
});

test("a project without a creator belongs to nobody who has no team member", () => {
  expect(isOwnProject({ ...project, created_by: null }, null)).toBe(false);
});
