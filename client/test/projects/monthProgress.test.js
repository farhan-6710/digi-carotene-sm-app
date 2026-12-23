import { describe, expect, test } from "vitest";

import { getDaysLeft, getMonthProgress, getProgressLabel, sortByBehind } from "@/utils/projects/monthProgress";
import { buildPromisedPostsCards, buildMonthCards, buildTaskCards } from "@/utils/projects/projectNumbers";

const PROJECT = {
  id: "p1",
  is_active: true,
  created_at: "2026-10-04T10:00:00Z",
  committed_reels: 6,
  committed_stories: 6,
};
const makePost = (values) => ({
  project_id: "p1",
  post_type: "reel",
  status: "posted",
  to_be_posted_date: "2026-12-05",
  ...values,
});
const makePosts = (count, values) => Array.from({ length: count }, () => makePost(values));
const DEC_16 = new Date(2026, 11, 16);

describe("the progress of a month", () => {
  test("is behind when fewer posts are done than the part of the month that is over", () => {
    // 15 of 31 days are over, so 5 of 12 posts should be done
    const progress = getMonthProgress(PROJECT, makePosts(3), DEC_16);
    expect(progress).toMatchObject({ promised: 12, done: 3, expected: 5, behindBy: 2 });
    expect(getProgressLabel(progress)).toBe("Behind by 2");
  });

  test("nothing is behind on the first day", () => {
    expect(getProgressLabel(getMonthProgress(PROJECT, [], new Date(2026, 11, 1)))).toBe("On track");
  });

  test("a project that starts during the month is measured from its start", () => {
    const getExpected = (values) => getMonthProgress({ ...PROJECT, ...values }, [], DEC_16).expected;
    expect(getExpected({ created_at: "2026-12-16T08:00:00Z" })).toBe(0);
    expect(getExpected({ start_date: "2026-12-10" })).toBe(2);
    expect(getExpected({ start_date: "2026-12-20" })).toBe(0);
  });

  test("more reels than promised do not make up for missing stories", () => {
    expect(getMonthProgress(PROJECT, makePosts(9), DEC_16).done).toBe(6);
  });

  test("counts only posted posts of this project and this month", () => {
    const posts = [
      makePost(),
      makePost({ status: "scheduled" }),
      makePost({ project_id: "p2" }),
      makePost({ to_be_posted_date: "2026-11-30" }),
      makePost({ to_be_posted_date: "2027-01-01" }),
    ];
    expect(getMonthProgress(PROJECT, posts, DEC_16).done).toBe(1);
  });

  test("says when all is done or nothing is promised", () => {
    const all = [...makePosts(6), ...makePosts(6, { post_type: "story" })];
    expect(getProgressLabel(getMonthProgress(PROJECT, all, DEC_16))).toBe("All done");
    expect(getProgressLabel(getMonthProgress({ ...PROJECT, committed_reels: 0, committed_stories: 0 }, [], DEC_16))).toBe("Nothing promised");
  });

  test("today counts as a day that is left", () => {
    expect(getDaysLeft(new Date(2026, 11, 31))).toBe(1);
    expect(getDaysLeft(new Date(2028, 1, 1))).toBe(29);
  });

  test("the project that is most behind comes first", () => {
    const row = (id, behindBy, promised) => ({ id, progress: { behindBy, promised, done: 0 } });
    expect(sortByBehind([row("a", 0, 2), row("b", 3, 9), row("c", 0, 8)]).map(({ id }) => id)).toEqual(["b", "c", "a"]);
  });
});

describe("the headline numbers", () => {
  const cardsById = (cards) => Object.fromEntries(cards.map((card) => [card.id, card]));

  test("a project shows what is done, scheduled, in progress and still to plan", () => {
    const posts = [...makePosts(2), makePost({ status: "scheduled" }), makePost({ status: "approved", post_type: "story" })];
    const cards = cardsById(buildMonthCards(PROJECT, posts, DEC_16));
    expect(cards.done).toMatchObject({ value: "2 of 12", description: "Behind by 3, 16\u00a0days\u00a0left" });
    expect(cards.scheduled.value).toBe(1);
    expect(cards["in-progress"].value).toBe(1);
    expect(cards.missing).toMatchObject({ value: 8, description: "3\u00a0reels, 5\u00a0stories" });
  });

  test("an inactive project is never behind", () => {
    const closed = { ...PROJECT, is_active: false };
    expect(buildMonthCards(closed, [], DEC_16)[0].description).toBe("This project is inactive");
    const rows = [PROJECT, closed].map((project) => ({ project, progress: getMonthProgress(project, [], DEC_16) }));
    expect(buildPromisedPostsCards(rows, DEC_16).map((card) => card.value)).toEqual([1, "0 of 12", 16]);
  });

  test("tasks that did not load are a dash, never 0", () => {
    expect(buildTaskCards(undefined, DEC_16).map((card) => card.value)).toEqual(["—", "—", "—"]);
  });

  test("a cancelled task is not open", () => {
    const tasks = [{ status: "todo", eta_date: "2026-12-01", eta_time: "5:00 PM" }, { status: "done" }, { status: "cancelled" }];
    expect(buildTaskCards(tasks, DEC_16).map((card) => card.value)).toEqual([1, 1, 1]);
  });
});
