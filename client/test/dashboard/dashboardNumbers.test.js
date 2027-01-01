import { describe, expect, test } from "vitest";

import { buildDashboardNumbers, chooseNumberCards, getCardColor } from "@/utils/dashboard/dashboardNumbers";
import { getPeriodRange } from "@/utils/shared/periods";

const NOW = new Date(2026, 11, 23, 14, 0);
const THIS_MONTH = { mode: "period", period: "this_month" };
const numbersOf = (lists, period = THIS_MONTH) =>
  buildDashboardNumbers(lists, "me", { period, range: getPeriodRange(period, NOW) }, NOW);
const textOf = ({ badges }) => badges.map(({ text }) => text).join(", ");

const ME = [{ team_member_id: "me" }];
const task = (eta_date, more) => ({ status: "todo", eta_date, eta_time: "11:59 PM", assignees: ME, ...more });
const post = (to_be_posted_date, status = "scheduled") => ({ to_be_posted_date, status, to_be_posted_time: "11:59 PM" });
const lead = (next_follow_up_at, stage = "new") => ({ stage, next_follow_up_at, created_at: "2026-12-22T08:00:00Z" });
const LISTS = {
  posts: [post("2026-12-01", "posted"), post("2026-12-24", "posted"), post("2026-12-22"), post("2026-12-23"), post("2026-12-30")],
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
  followUps: { overdue: [{ due_at: "2026-12-22T08:00:00Z" }], due_today: [{}] },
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
    expect(cardsFor({ "leads.read": "own", "tasks.read": "own" })).toEqual(["myTasks", "newLeads", "followUps", "toReview"]);
  });

  test("the tasks of everyone for who may read them all, and else the own ones", () => {
    expect(cardsFor({ "tasks.read": "all" })).toEqual(["allTasks", "toReview"]);
    expect(cardsFor({ "tasks.read": "own" })).toEqual(["myTasks", "toReview"]);
  });

  test("none for someone without a role", () => {
    expect(cardsFor({})).toEqual([]);
  });
});

describe("the number cards of the Dashboard", () => {
  test("posts of this month: how many are posted, also before their day, and what is left", () => {
    const { posts } = numbersOf(LISTS);
    expect(posts).toMatchObject({ value: "2", valueNote: "of 5 posted", color: "destructive" });
    expect(textOf(posts)).toBe("1 overdue, 1 due today, 1 upcoming, 2 posted");
  });

  test("all tasks: only the open ones, by when they are due. Those without a date are upcoming", () => {
    const { allTasks } = numbersOf(LISTS);
    expect([allTasks.value, textOf(allTasks)]).toEqual(["4", "1 overdue, 1 due today, 2 upcoming"]);
  });

  test("own tasks: those to do and to review, as on My tasks, without the ones only followed", () => {
    const { myTasks, toReview } = numbersOf(LISTS);
    expect([myTasks.value, toReview.value, textOf(toReview)]).toEqual(["2", "1", "1 overdue"]);
  });

  test("follow-ups: overdue and due today from the Follow-ups page, upcoming from the open leads", () => {
    const { followUps } = numbersOf(LISTS);
    expect([followUps.value, textOf(followUps)]).toEqual(["3", "1 overdue, 1 due today, 1 upcoming"]);
  });

  test("shoots of the next 7 days by approval, and the active clients", () => {
    const { shoots, clients } = numbersOf(LISTS);
    expect(shoots).toMatchObject({ value: "1", valueNote: "of 2 approved", color: "warning" });
    expect(textOf(shoots)).toBe("1 to approve, 1 approved");
    expect(clients).toMatchObject({ value: "2", description: "1 inactive" });
  });

  test("nothing there is one sentence, and no open task is green", () => {
    const { posts, allTasks } = numbersOf({ posts: [], allTasks: [] });
    expect(posts).toMatchObject({ value: "0", badges: [], description: "No posts planned", color: "primary" });
    expect(posts.valueNote).toBeUndefined();
    expect(allTasks).toMatchObject({ value: "0", badges: [], description: "Nothing left to do", color: "success" });
  });

  test("a list that did not load is grey, without a 0 and without words", () => {
    const cards = Object.values(numbersOf({}));
    expect(cards.every((card) => card.value === "—" && card.color === "neutral" && !card.badges && !card.description)).toBe(true);
  });
});

test("the colour of a card: overdue before today before its quiet colour, and a part with 0 does not count", () => {
  const colorOf = (overdue, today) =>
    getCardColor([{ value: overdue, color: "destructive" }, { value: today, color: "warning" }, { value: 5, color: "success" }], "primary");
  expect([colorOf(1, 1), colorOf(0, 1), colorOf(0, 0)]).toEqual(["destructive", "warning", "primary"]);
});

describe("the card of new leads", () => {
  const newLeads = (new_leads, new_leads_before, period) =>
    numbersOf({ ...LISTS, leadCounts: { new_leads, new_leads_before } }, period).newLeads;

  test("says in words how many more or fewer than in the same days of last month", () => {
    expect(newLeads(12, 10)).toMatchObject({ value: "12", color: "info", badges: [{ text: "2 more than a month ago", color: "success" }] });
    expect(newLeads(4, 10).badges).toEqual([{ text: "6 fewer than a month ago", color: "warning" }]);
    expect(newLeads(10, 10)).toMatchObject({ description: "Same as a month ago" });
  });

  test("names the days it compares with", () => {
    const wordsOf = (period) => newLeads(1, 0, period).badges[0].text;
    expect(wordsOf({ mode: "period", period: "last_month" })).toBe("1 more than the month before");
    expect(wordsOf({ mode: "period", period: "last_3_months" })).toBe("1 more than the 3 months before");
    expect(wordsOf({ mode: "range", from: new Date(2026, 11, 1), to: new Date(2026, 11, 7) })).toBe("1 more than the 7 days before");
    expect(wordsOf({ mode: "range", from: new Date(2026, 11, 23), to: new Date(2026, 11, 23) })).toBe("1 more than the day before");
  });

  test("says for which time the number is", () => {
    expect(newLeads(1, 1).note).toBe("This month");
    expect(newLeads(1, 1, { mode: "range", from: new Date(2026, 11, 1), to: new Date(2026, 11, 7) }).note).toBe("Dec 1 – Dec 7");
    expect(newLeads(1, 2, { mode: "all" })).toMatchObject({ description: "Nothing to compare with" });
  });
});
