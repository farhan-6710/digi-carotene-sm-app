import { describe, expect, test } from "vitest";

import { filterPostsByScope } from "@/features/posts-management/utils/postsFilterUtils";

const post = (id, project_id, status) => ({ id, project_id, status });
const posts = [post("a", "p1", "posted"), post("b", "p2", "editing"), post("c", "p3", "editing")];
const projects = [
  { id: "p1", client_id: "c1" },
  { id: "p2", client_id: "c2" },
];

describe("filterPostsByScope", () => {
  test("returns everything when no picker is set", () => {
    expect(filterPostsByScope(posts, projects, { clientIds: [], projectIds: [] })).toHaveLength(3);
  });

  test("filters by status, project and client", () => {
    expect(filterPostsByScope(posts, projects, { clientIds: [], projectIds: [], status: "editing" }).map((p) => p.id)).toEqual(["b", "c"]);
    expect(filterPostsByScope(posts, projects, { clientIds: [], projectIds: ["p1"] }).map((p) => p.id)).toEqual(["a"]);
    expect(filterPostsByScope(posts, projects, { clientIds: ["c2"], projectIds: [] }).map((p) => p.id)).toEqual(["b"]);
  });

  test("drops posts whose project has no known client when filtering by client", () => {
    expect(filterPostsByScope(posts, projects, { clientIds: ["c1", "c2"], projectIds: [] }).map((p) => p.id)).toEqual(["a", "b"]);
  });
});
