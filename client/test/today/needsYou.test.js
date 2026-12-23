import { describe, expect, test } from "vitest";

import { buildNeedsYou } from "@/utils/today/needsYou";

const NOW = new Date(2026, 11, 23, 14, 0);
const MANAGER = { memberId: "me", isApprover: true, canUpdatePosts: true };
const EDITOR = { memberId: "me", isApprover: false, canUpdatePosts: false };
const ids = (lists, person) => buildNeedsYou(lists, person, NOW).map((row) => row.id);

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

describe("What needs you", () => {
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
      "approval", "soon-plan", "review", "late-high", "late", "follow-ups", "later-plan", "late-post", "followed",
    ]);
  });

  test("a task in review is not late for the person who made it", () => {
    expect(ids({ tasks: [task("sent", { status: "in_review", reviewer_id: "other" })] }, EDITOR)).toEqual([]);
  });

  test("all late follow-ups are one row with the first two names", () => {
    const followUps = ["Ravi", "Mia", "Tom"].map((name, i) => ({ id: name, due_at: `2026-12-2${i}T06:00:00Z`, lead: { name } }));
    expect(buildNeedsYou({ followUps }, MANAGER, NOW)[0]).toMatchObject({
      title: "3 late follow-ups",
      detail: "Ravi, Mia and 1 more",
      since: "Oldest from Dec 20",
    });
  });

  test("late posts only for roles that can change them, suggested changes only for those who make them", () => {
    const posts = [post("late"), post("changes", { status: "changes_suggested", to_be_posted_date: "2026-12-28" })];
    expect(ids({ posts }, MANAGER)).toEqual(["late"]);
    expect(ids({ posts }, EDITOR)).toEqual(["changes"]);
  });
});

describe("production plans in What needs you", () => {
  test("the shoot incharge sees the contents that wait for their approval, nobody else", () => {
    const contents = [content({ shoot_incharge_approval: "pending" }), content({ shoot_incharge_approval: "pending" })];
    const [row] = buildNeedsYou({ plans: [plan("p", "2026-12-28", contents, "me")] }, EDITOR, NOW);
    expect(row).toMatchObject({ title: "Approve 2 contents", since: "Shoot Dec 28" });
    expect(ids({ plans: [plan("p", "2026-12-28", contents)] }, EDITOR)).toEqual([]);
  });

  test("rejected contents wait for those who write them, not for admins and managers", () => {
    const plans = [plan("p", "2026-12-28", [content({ client_approval: "rejected" })])];
    expect(buildNeedsYou({ plans }, EDITOR, NOW)[0].title).toBe("Change 1 rejected content");
    expect(ids({ plans }, MANAGER)).toEqual([]);
  });
});
