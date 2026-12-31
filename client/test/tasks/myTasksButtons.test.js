import { expect, test } from "vitest";

import { getMyTasksButtons } from "@/utils/tasks/myTasksButtons";
import { EMPTY_TASK_FILTERS, makeTask } from "./taskFixtures";

// Monday 14 December 2026, 11:00 in India
const now = new Date("2026-12-14T11:00:00+05:30");
const list = {
  view: "list", tab: "all", sort: "eta_asc", statusFilter: "incomplete", clientFilter: "all", projectFilter: "all",
  searchQuery: "", range: null, advancedFilters: EMPTY_TASK_FILTERS,
};
const late = makeTask({ id: "late", title: "Edit reel", eta_time: "7:00 PM" });
const review = makeTask({ id: "review", status: "in_review", eta_date: "2026-12-20", eta_time: "7:00 PM" });
const done = makeTask({ id: "done", status: "done", eta_time: "7:00 PM" });

const buttons = {
  tasks: [late, review, done],
  waitingTasks: { reviews: [review], late: [late], followed: [] },
  waitingIds: ["reviews", "late", "followed"],
  list,
  teamMemberId: "m1",
};
const textOf = (changes) =>
  getMyTasksButtons({ ...buttons, ...changes }, now).map(({ label, count }) => `${label} ${count ?? "–"}`);

test("each button counts its tasks", () => {
  expect(textOf()).toEqual(["Open 2", "To review 1", "Late 1", "Late, following 0"]);
});

test("the number follows the other filters, but not the status, which the button sets itself", () => {
  expect(textOf({ list: { ...list, searchQuery: "reel" } })).toEqual(["Open 1", "To review 0", "Late 1", "Late, following 0"]);
  expect(textOf({ list: { ...list, statusFilter: "done" } })).toEqual(textOf());
});

test("the board has a column for every status, so its first button is All", () => {
  expect(textOf({ list: { ...list, view: "board" } })[0]).toBe("All 3");
});

test("a list that is not loaded has no number, and not 0", () => {
  expect(textOf({ waitingTasks: undefined })).toEqual(["Open 2", "To review –", "Late –", "Late, following –"]);
  expect(textOf({ tasks: undefined })[0]).toBe("Open –");
});

test("only the chosen buttons show", () => {
  expect(textOf({ waitingIds: ["late"] })).toEqual(["Open 2", "Late 1"]);
});
