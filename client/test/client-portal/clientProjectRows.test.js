import { expect, test } from "vitest";

import { buildClientProjectRows } from "@/utils/client-portal/clientProjectRows";

const socials = { instagram: "instagram.com/bloom" };

test("all three kinds are in one list: social media, development, other", () => {
  const rows = buildClientProjectRows({
    otherProjects: [{ id: "o1", project_name: "Print", is_active: false, team_members: null }],
    devProjects: [{ id: "d1", project_name: "Shop", is_active: false, status: "completed", team_members: { member_name: "Ravi" } }],
    smProjects: [{ id: "s1", project_name: "Bloom", is_active: true, socials, team_members: { member_name: "Asha" } }],
  });

  expect(rows).toEqual([
    { id: "s1", project_name: "Bloom", project_kind: "sm", manager_name: "Asha", status_label: "Active", socials, detailPath: "/client-portal/projects/s1" },
    { id: "d1", project_name: "Shop", project_kind: "dev", manager_name: "Ravi", status_label: "Completed", socials: undefined, detailPath: "/client-portal/projects/development/d1" },
    { id: "o1", project_name: "Print", project_kind: "other", manager_name: null, status_label: "Inactive", socials: undefined, detailPath: "/client-portal/projects/other/o1" },
  ]);
});
