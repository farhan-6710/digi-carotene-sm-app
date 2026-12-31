import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { TaskDueText } from "@/components/tasks/TaskDueText";
import { makeTask } from "./taskFixtures";

// Monday 14 December 2026, 11:00 in India
beforeEach(() => vi.useFakeTimers({ now: new Date("2026-12-14T11:00:00+05:30") }));
afterEach(() => vi.useRealTimers());

const textOf = (task) =>
  renderToStaticMarkup(createElement(TaskDueText, { task: makeTask(task) })).replace(/<[^>]+>/g, "").replaceAll("\u00a0", " ");

test.each([
  ["no date", { eta_date: "", eta_time: "" }, "No date"],
  ["later today", { eta_date: "2026-12-14", eta_time: "5:00 PM" }, "Today · 5:00 PM"],
  ["tomorrow", { eta_date: "2026-12-15", eta_time: "5:00 PM" }, "Tomorrow · 5:00 PM"],
  ["late since this morning", { eta_date: "2026-12-14", eta_time: "9:00 AM" }, "Today · late"],
  ["late since yesterday", { eta_date: "2026-12-13", eta_time: "5:00 PM" }, "Dec 13 · 1 day late"],
  ["late for days", { eta_date: "2026-12-10", eta_time: "5:00 PM" }, "Dec 10 · 4 days late"],
  ["done, so never late", { eta_date: "2026-12-10", eta_time: "5:00 PM", status: "done" }, "Dec 10 · 5:00 PM"],
])("says when a task is due: %s", (_name, task, text) => {
  expect(textOf(task)).toBe(text);
});
