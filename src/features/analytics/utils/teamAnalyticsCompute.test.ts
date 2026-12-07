import { describe, expect, test } from "bun:test";

import {
  buildManagerWorkload,
  buildManagerWorkloadChart,
  buildRoleDistribution,
} from "@/features/analytics/utils/teamAnalyticsCompute";
import type { Post } from "@/features/posts-management/types/types";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import type { TeamMember } from "@/features/team-management/types/types";

const BASE_MEMBER: TeamMember = {
  id: "m1",
  member_name: "Asha",
  email: "asha@example.com",
  mobile_number: null,
  team_role: "manager",
  on_leave: false,
  created_at: "2026-01-01",
  updated_at: "2026-01-01",
};

const BASE_PROJECT: ProjectListItem = {
  id: "p1",
  project_name: "Project",
  client_id: "c1",
  socials: null,
  manager_id: "m1",
  start_date: null,
  eta_date: null,
  is_active: true,
  committed_single_posts: 0,
  committed_carousels: 0,
  committed_reels: 0,
  committed_stories: 0,
  committed_videos: 0,
  created_at: "2026-01-01",
  updated_at: "2026-01-01",
  clients: null,
  team_members: null,
  team_member_ids: [],
};

const BASE_POST: Post = {
  id: "post",
  project_id: "p1",
  post_title: null,
  post_type: "reel",
  socials: null,
  post_links: null,
  to_be_posted_date: "2026-01-01",
  to_be_posted_time: "10:00 AM",
  posted_date: null,
  posted_time: null,
  status: "posted",
  content_pillar: null,
  context_description: null,
  script: null,
  reference_link: null,
  shoot_date: null,
  shoot_notes: null,
  source_production_plan_item_id: null,
  created_at: "2026-01-01",
};

const member = (patch: Partial<TeamMember>): TeamMember => ({ ...BASE_MEMBER, ...patch });
const project = (patch: Partial<ProjectListItem>): ProjectListItem => ({ ...BASE_PROJECT, ...patch });
const post = (patch: Partial<Post>): Post => ({ ...BASE_POST, ...patch });

describe("buildRoleDistribution", () => {
  test("counts members per role and drops empty roles", () => {
    const members = [member({ id: "a" }), member({ id: "b" }), member({ id: "c", team_role: "editor" })];
    const result = buildRoleDistribution(members);
    expect(result.map((row) => [row.key, row.value])).toEqual([
      ["editor", 1],
      ["manager", 2],
    ]);
  });

  test("returns nothing for no members", () => {
    expect(buildRoleDistribution([])).toEqual([]);
  });
});

describe("buildManagerWorkload", () => {
  const members = [member({ id: "m1", member_name: "Asha" }), member({ id: "m2", member_name: "Ben" })];
  const projects = [
    project({ id: "p1", manager_id: "m1" }),
    project({ id: "p2", manager_id: "m1" }),
    project({ id: "p3", manager_id: "m2" }),
  ];

  test("groups posts by the project's manager and splits by status", () => {
    const posts = [
      post({ id: "1", project_id: "p1", status: "posted" }),
      post({ id: "2", project_id: "p2", status: "scheduled" }),
      post({ id: "3", project_id: "p2", status: "editing" }),
      post({ id: "4", project_id: "p3", status: "posted" }),
    ];
    const [first, second] = buildManagerWorkload(posts, projects, members);
    expect(first).toEqual({
      id: "m1",
      name: "Asha",
      meta: "2 projects",
      total: 3,
      posted: 1,
      scheduled: 1,
      notPosted: 1,
    });
    expect(second.name).toBe("Ben");
  });

  test("skips posts with no known project and names unknown managers", () => {
    const posts = [post({ project_id: "missing" }), post({ project_id: "p4" })];
    const extra = [...projects, project({ id: "p4", manager_id: "m9" })];
    const result = buildManagerWorkload(posts, extra, members);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Unknown manager");
  });

  test("sorts ties by name", () => {
    const posts = [post({ project_id: "p3" }), post({ project_id: "p1" })];
    expect(buildManagerWorkload(posts, projects, members).map((row) => row.name)).toEqual(["Asha", "Ben"]);
  });
});

describe("buildManagerWorkloadChart", () => {
  test("keeps the first rows up to the limit as label / value", () => {
    const rows = [
      { id: "a", name: "A", total: 5, posted: 0, scheduled: 0, notPosted: 0 },
      { id: "b", name: "B", total: 3, posted: 0, scheduled: 0, notPosted: 0 },
    ];
    expect(buildManagerWorkloadChart(rows, 1)).toEqual([{ label: "A", value: 5 }]);
  });
});
