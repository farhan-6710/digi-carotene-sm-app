import { describe, expect, test } from "vitest";

import { buildDashboardNumbers, chooseNumberCards } from "@/utils/dashboard/dashboardNumbers";
import { getPeriodRange } from "@/utils/shared/periods";

const NOW = new Date(2026, 11, 23, 14, 0);
const THIS_MONTH = { mode: "period", period: "this_month" };
const numbersOf = (lists, period = THIS_MONTH) =>
  buildDashboardNumbers(lists, "me", { period, range: getPeriodRange(period, NOW) }, NOW);
const textOf = ({ parts }) => parts.map(({ label, value }) => `${label} ${value}`).join(", ");

const ME = [{ team_member_id: "me" }];
const task = (eta_date, more) => ({ status: "todo", eta_date, eta_time: "11:59 PM", assignees: ME, ...more });
const post = (to_be_posted_date, status = "scheduled") => ({ to_be_posted_date, status, to_be_posted_time: "11:59 PM" });
const lead = (next_follow_up_at, stage = "new") => ({ stage, next_follow_up_at, created_at: "2026-12-22T08:00:00Z" });
const LISTS = {
  posts: [post("2026-12-01", "posted"), post("2026-12-24", "posted"), post("2026-12-22"), post("2026-12-23"), post("2026-12-30")],
  postsBefore: [post("2026-11-01"), post("2026-11-02")],
  allTasks: [
    task("2026-12-22"), task("2026-12-23"), task("2026-12-30", { status: "in_review" }), task(null),
    task("2026-12-01", { status: "done" }), task("2026-12-01", { status: "cancelled" }),
  ],
  myTasks: [
    task("2026-12-23"),
    task("2026-12-20", { status: "in_review", reviewer_id: "me", assignees: [] }),
    task("2026-12-20", { assignees: [] }), // only followed
  ],
  leadCounts: { new_leads: 12, new_leads_before: 10 },
  leads: [
    lead("2026-12-22T08:00:00Z"), lead("2026-12-23T13:00:00Z"), lead("2026-12-24T08:00:00Z"),
    lead("2026-12-30T08:00:00Z", "won"), lead(null), lead(null, "lost"),
  ],
  followUps: { overdue: [{}], due_today: [{}] },
  plans: [
    { shoot_date: "2026-12-22", contents: [] },
    { shoot_date: "2026-12-23", contents: [] },
    { shoot_date: "2026-12-30", contents: [{ manager_approval: "pending" }] },
    { shoot_date: "2026-12-31", contents: [] },
  ],
  clients: [{ is_active: true }, { is_active: false }, { is_active: true }],
};

describe("which number cards a role gets", () => {
  const cardsFor = (scopes) => chooseNumberCards((name) => Boolean(scopes[name]), (name) => scopes[name] ?? null);

  test("the first four whose pages it opens, the work of the agency first", () => {
    expect(chooseNumberCards(() => true, () => "all")).toEqual(["posts", "allTasks", "newLeads", "followUps"]);
    expect(cardsFor({ "leads.read": "own", "tasks.read": "own" })).toEqual(["newLeads", "followUps", "myTasks", "toReview"]);
  });

  test("the tasks of everyone only for who may read them all", () => {
    expect(cardsFor({ "tasks.read": "own" })).toEqual(["myTasks", "toReview"]);
  });

  test("none for someone without a role", () => {
    expect(cardsFor({})).toEqual([]);
  });
});

describe("the number cards of the Dashboard", () => {
  test("posts of this month: posted also before its day, late, today and later", () => {
    const { posts } = numbersOf(LISTS);
    expect(textOf(posts)).toBe("Posted 2, Late 1, Today 1, Later 1");
    expect(posts).toMatchObject({ value: "5", change: { text: "1 late", isGood: false }, description: "November had 2" });
  });

  test("all tasks: only the open ones, by when they are due", () => {
    const { allTasks } = numbersOf(LISTS);
    expect(textOf(allTasks)).toBe("Late 1, Today 1, Later 1, No date 1");
    expect(allTasks).toMatchObject({ value: "4", description: "1 in review" });
  });

  test("own tasks: those to do and to review, as on My tasks, without the ones only followed", () => {
    const { myTasks, toReview } = numbersOf(LISTS);
    expect([myTasks.value, toReview.value]).toEqual(["2", "1"]);
    expect(textOf(toReview)).toBe("Late 1, Today 0, Later 0, No date 0");
  });

  test("follow-ups: late and today from the Follow-ups page, later ones from the open leads", () => {
    const { followUps } = numbersOf(LISTS);
    expect(textOf(followUps)).toBe("Late 1, Today 1, Later 1");
    expect(followUps).toMatchObject({ value: "3", description: "1 lead has no next step" });
  });

  test("shoots of the next 7 days by approval, and the active clients", () => {
    const { shoots, clients } = numbersOf(LISTS);
    expect([shoots.value, textOf(shoots)]).toEqual(["2", "Approved 1, Not approved yet 1"]);
    expect([clients.value, textOf(clients)]).toEqual(["2", "Active 2, Inactive 1"]);
  });

  test("a colour means the same in every card", () => {
    const parts = Object.values(numbersOf(LISTS)).flatMap((card) => card.parts ?? []);
    const colorsOf = (label) => [...new Set(parts.filter((part) => part.label === label).map((part) => part.color))];
    expect(["Late", "Today", "Later"].map(colorsOf)).toEqual([["var(--destructive)"], ["var(--warning)"], ["var(--chart-1)"]]);
  });

  test("an empty list is 0 with an empty bar, and a list that did not load is never 0", () => {
    const { posts } = numbersOf({ posts: [], postsBefore: LISTS.postsBefore });
    expect(posts).toMatchObject({ value: "0", change: undefined, description: "November had 2" });
    expect(Object.values(numbersOf({})).every((card) => card.value === "—" && !card.parts && !card.trend)).toBe(true);
  });
});

describe("the card of new leads", () => {
  const newLeads = (new_leads, new_leads_before, period) =>
    numbersOf({ ...LISTS, leadCounts: { new_leads, new_leads_before } }, period).newLeads;

  test("compares with the same days of last month: more is good, fewer is bad, nothing before has no percent", () => {
    expect(newLeads(12, 10)).toMatchObject({ change: { text: "20%", isGood: true, direction: "up" }, description: "from 10 (Nov 1 – Nov 23)" });
    expect(newLeads(5, 10).change).toEqual({ text: "50%", isGood: false, direction: "down" });
    expect(newLeads(10, 10).change).toBeUndefined();
    expect(newLeads(4, 0)).toMatchObject({ description: "Before: 0 (Nov 1 – Nov 23)" });
  });

  test("says for which time the number is", () => {
    expect(newLeads(1, 1).note).toBe("This month");
    expect(newLeads(1, 1, { mode: "range", from: new Date(2026, 11, 1), to: new Date(2026, 11, 7) }).note).toBe("Dec 1 – Dec 7");
    expect(newLeads(1, 1, { mode: "all" })).toMatchObject({ description: "All leads so far" });
  });
});
