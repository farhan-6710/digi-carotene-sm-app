import { describe, expect, test } from "vitest";

import { getDaysLeft, getMonthProgress, getProgressLabel, sortByBehind } from "@/utils/projects/monthProgress";
import { getMonthNextStep } from "@/utils/projects/monthNextStep";
import {
  buildClientTaskNumbers,
  buildPostNumbers,
  buildPromisedPostsCards,
  buildTaskNumbers,
} from "@/utils/projects/projectNumbers";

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

describe("the next step of a month", () => {
  const getText = (values, posts) => getMonthNextStep(getMonthProgress({ ...PROJECT, ...values }, posts, DEC_16), DEC_16);
  const NOTHING_PROMISED = { committed_reels: 0, committed_stories: 0 };

  test("names the late posts first, then what has no day yet", () => {
    const posts = [...makePosts(5), makePost({ status: "scheduled" }), ...makePosts(5, { post_type: "story" })];
    expect(getText({}, posts)).toBe("1\u00a0post should be out already. Still to plan this month: 1\u00a0story.");
    expect(getText({}, [])).toBe("Still to plan this month: 6\u00a0reels, 6\u00a0stories.");
  });

  test("a post of today is not late", () => {
    const posts = [makePost({ status: "scheduled", to_be_posted_date: "2026-12-16" })];
    expect(getText({ ...NOTHING_PROMISED, committed_reels: 1 }, posts)).toBe("Every promised post has a day.");
  });

  test("says when all is out or nothing is promised", () => {
    expect(getText({ ...NOTHING_PROMISED, committed_reels: 1 }, [makePost()])).toBe("Every promised post of this month is out.");
    expect(getText(NOTHING_PROMISED, [])).toBe("No posts are promised for this month.");
  });
});

describe("the headline numbers", () => {
  const valuesOf = (numbers) => Object.fromEntries(numbers.map(({ label, value }) => [label, value]));
  const LATE_TASK = { status: "todo", eta_date: "2026-12-01", eta_time: "5:00 PM" };
  const TASKS = [LATE_TASK, { status: "done" }, { status: "cancelled" }];

  test("an inactive project is never behind", () => {
    const closed = { ...PROJECT, is_active: false };
    const rows = [PROJECT, closed].map((project) => ({ project, progress: getMonthProgress(project, [], DEC_16) }));
    expect(buildPromisedPostsCards(rows, DEC_16).map((card) => card.value)).toEqual([1, "0 of 12", 16]);
  });

  test("tasks that did not load are a dash, never 0", () => {
    expect(valuesOf(buildTaskNumbers(PROJECT, undefined, DEC_16))).toEqual({ Due: "No date", "Open tasks": "—", "Done tasks": "—" });
  });

  test("a cancelled task is not open, and only the team sees what is late", () => {
    const numbers = { Due: "No date", "Open tasks": 1, "Done tasks": 1 };
    expect(valuesOf(buildTaskNumbers(PROJECT, TASKS, DEC_16))).toEqual({ ...numbers, "Late tasks": 1 });
    expect(valuesOf(buildClientTaskNumbers(PROJECT, TASKS, DEC_16))).toEqual(numbers);
  });

  test("the due date says how far away it is while the project runs", () => {
    const getDue = (values) => buildTaskNumbers({ ...PROJECT, ...values }, [], DEC_16)[0];
    expect(getDue({ eta_date: "2026-12-17" })).toMatchObject({ value: "Dec 17, 2026", hint: "in 1 day", isBad: false });
    expect(getDue({ eta_date: "2026-12-16" }).hint).toBe("today");
    expect(getDue({ eta_date: "2026-12-14" })).toMatchObject({ hint: "2 days late", isBad: true });
    expect(getDue({ eta_date: "2026-12-14", status: "completed" }).hint).toBeUndefined();
  });

  test("every post is in exactly one number", () => {
    const posts = ["posted", "scheduled", "editing", "approved"].map((status) => ({ status }));
    expect(valuesOf(buildPostNumbers(posts))).toEqual({ Posted: 1, Scheduled: 1, "In the making": 2 });
  });
});
