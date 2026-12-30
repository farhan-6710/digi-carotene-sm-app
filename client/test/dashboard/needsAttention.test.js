import { describe, expect, test } from "vitest";

import { getNeedsAttentionRows, countByArea } from "@/utils/dashboard/needsAttention";
import { getAllDatesPosts } from "@/utils/posts/allDatesPosts";

const NOW = new Date(2026, 11, 23, 14, 0);
const MANAGER = { memberId: "me", isApprover: true, canEditContents: true, canApprovePosts: true, canUpdatePost: () => true };
const EDITOR = { memberId: "me", isApprover: false, canEditContents: true, canApprovePosts: false, canUpdatePost: () => false };
const ids = (lists, person) => getNeedsAttentionRows(lists, person, NOW).map((row) => row.id);

const task = (id, values) => ({
  id,
  title: id,
  status: "todo",
  priority: "medium",
  eta_date: "2026-12-22",
  eta_time: "7:00 PM",
  reviewer_id: null,
  assignees: [{ team_member_id: "me", team_member: { member_name: "Asha" } }],
  ...values,
});
const post = (id, values) => ({
  id, post_title: id, status: "scheduled", to_be_posted_date: "2026-12-22", to_be_posted_time: "10:00 AM", ...values,
});
const content = (values) => ({
  id: "c", manager_approval: "approved", shoot_incharge_approval: "approved", client_approval: "approved", ...values,
});
const plan = (id, shoot_date, contents, shoot_incharge_id = "other") => ({
  id, plan_name: id, client_name: "Lotus", shoot_date, contents, shoot_incharge_id,
});
const OTHERS = [{ team_member_id: "other", team_member: { member_name: "Ben" } }];

describe("Needs attention", () => {
  test("is empty when nothing waits or nothing has loaded", () => {
    expect(ids({}, MANAGER)).toEqual([]);
  });

  test("puts what others wait for first, then what is late, then the rest", () => {
    const pending = [content({ manager_approval: "pending" })];
    const lists = {
      approvals: [{ id: "approval" }],
      plans: [plan("later-plan", "2027-01-10", pending), plan("soon-plan", "2026-12-24", pending)],
      tasks: [
        task("followed", { assignees: OTHERS }),
        task("late"),
        task("late-high", { priority: "high" }),
        task("review", { status: "in_review", reviewer_id: "me", assignees: OTHERS, eta_date: "2026-12-30" }),
      ],
      followUps: [{ id: "f1", due_at: "2026-12-20T06:00:00Z", lead: { name: "Ravi" } }],
      posts: [post("late-post")],
    };
    expect(ids(lists, MANAGER)).toEqual([
      "approval", "soon-plan", "review", "late-high", "late", "f1", "later-plan", "late-post", "followed",
    ]);
  });

  test("a task in review is not late for the person who made it", () => {
    expect(ids({ tasks: [task("sent", { status: "in_review", reviewer_id: "other" })] }, EDITOR)).toEqual([]);
  });

  test("up to three of one kind are rows of their own, more are one row", () => {
    const names = ["Lotus", "Skin Origins", "Lotus", "Cafe Mia", "Zen"];
    const posts = names.map((client_name, i) => post(`p${i}`, { client_name, to_be_posted_date: `2026-12-1${5 - i}` }));
    expect(ids({ posts: posts.slice(0, 3) }, MANAGER)).toEqual(["p0", "p1", "p2"]);
    expect(getNeedsAttentionRows({ posts: posts.slice(0, 4) }, MANAGER, NOW)).toMatchObject([
      { title: "4 late posts", detail: "Lotus, Skin Origins and 1 more", since: "Oldest from Dec 12", to: "/team-portal/posts?show=late" },
    ]);
    expect(getNeedsAttentionRows({ posts }, MANAGER, NOW)[0].detail).toBe("Lotus, Skin Origins and 2 more");
  });

  test("a kind that did not load is left out, and the others stay grouped", () => {
    const followUps = ["Ravi", "Mia", "Tom", "Eva"].map((name, i) => ({ id: name, due_at: `2026-12-2${i}T06:00:00Z`, lead: { name } }));
    expect(getNeedsAttentionRows({ posts: undefined, followUps }, MANAGER, NOW)).toMatchObject([
      { title: "4 late follow-ups", detail: "Ravi, Mia and 2 more", since: "Oldest from Dec 20", to: "/team-portal/follow-ups?owner=all" },
    ]);
  });

  test("a row for many has the number of the list that it opens", () => {
    const EXECUTIVE = { memberId: "me", isApprover: false, canApprovePosts: false, canUpdatePost: () => true };
    const posts = [0, 1, 2, 3].map((i) => post(`p${i}`, { status: i ? "scheduled" : "changes_suggested" }));
    const rows = getNeedsAttentionRows({ posts }, EXECUTIVE, NOW);
    expect(rows.map((row) => row.id)).toEqual(["p0", "late-posts"]);
    expect(rows[1].title).toBe(`${getAllDatesPosts(posts, "late", NOW).length} late posts`);
    // One by one, a post stands here only once
    expect(ids({ posts: posts.slice(0, 3) }, EXECUTIVE)).toEqual(["p0", "p1", "p2"]);
  });

  test("the switch counts every thing of an area, also those in one row, and leaves out empty areas", () => {
    const posts = ["a", "b", "c", "d"].map((id) => post(id));
    const rows = getNeedsAttentionRows({ posts, tasks: [task("late")] }, MANAGER, NOW);
    expect(countByArea(rows).map(({ id, count }) => [id, count])).toEqual([["tasks", 1], ["posts", 4]]);
  });

  test("tasks of one kind become one row too", () => {
    const tasks = ["a", "b", "c", "d"].map((id) => task(id));
    expect(getNeedsAttentionRows({ tasks }, EDITOR, NOW)).toMatchObject([{ title: "4 late tasks", to: "/team-portal/tasks?show=late" }]);
  });

  test("late posts only for roles that can change them, suggested changes only for those who make them", () => {
    const posts = [post("late"), post("changes", { status: "changes_suggested", to_be_posted_date: "2026-12-28" })];
    expect(ids({ posts }, MANAGER)).toEqual(["late"]);
    expect(ids({ posts }, EDITOR)).toEqual(["changes"]);
  });

  test("a role that may change only its own posts sees only its own late posts", () => {
    const OWN = { ...EDITOR, canApprovePosts: true, canUpdatePost: (one) => one.created_by === "me" };
    expect(ids({ posts: [post("mine", { created_by: "me" }), post("theirs", { created_by: "other" })] }, OWN)).toEqual(["mine"]);
  });
});

describe("production plans in Needs attention", () => {
  test("the shoot incharge sees the contents that wait for their approval, nobody else", () => {
    const contents = [content({ shoot_incharge_approval: "pending" }), content({ shoot_incharge_approval: "pending" })];
    const [row] = getNeedsAttentionRows({ plans: [plan("p", "2026-12-28", contents, "me")] }, EDITOR, NOW);
    expect(row).toMatchObject({ title: "Approve 2 contents", since: "Shoot Dec 28" });
    expect(ids({ plans: [plan("p", "2026-12-28", contents)] }, EDITOR)).toEqual([]);
  });

  test("rejected contents wait for those who write them, not for those who approve or only look", () => {
    const plans = [plan("p", "2026-12-28", [content({ client_approval: "rejected" })])];
    expect(getNeedsAttentionRows({ plans }, EDITOR, NOW)[0].title).toBe("Change 1 rejected content");
    expect(ids({ plans }, MANAGER)).toEqual([]);
    expect(ids({ plans }, { ...EDITOR, canEditContents: false })).toEqual([]);
  });

  test("more than three plans to approve are one row, first when a shoot is close", () => {
    const pending = [content({ manager_approval: "pending" })];
    const plans = ["2027-01-10", "2027-01-04", "2027-01-05", "2026-12-24"].map((day, i) => plan(`p${i}`, day, pending));
    const tasks = [task("late")];
    expect(ids({ plans, tasks }, MANAGER)).toEqual(["plans-to-approve", "late"]);
    expect(getNeedsAttentionRows({ plans }, MANAGER, NOW)[0]).toMatchObject({ title: "4 production plans to approve", since: "First shoot tomorrow" });
    expect(ids({ plans: [...plans.slice(0, 3), plan("p4", "2027-02-01", pending)], tasks }, MANAGER)).toEqual(["late", "plans-to-approve"]);
  });
});
