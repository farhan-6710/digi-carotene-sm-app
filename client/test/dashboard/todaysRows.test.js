import { describe, expect, test } from "vitest";

import { buildTodaysRows, toTimeText } from "@/utils/dashboard/todaysRows";

const NOW = new Date(2026, 11, 23, 14, 0);
const EXECUTIVE = { memberId: "me", canApprovePosts: false, canUpdatePost: () => true };
const ME = [{ team_member_id: "me" }];
const post = (id, values) => ({
  id, post_title: id, status: "scheduled", to_be_posted_date: "2026-12-23", to_be_posted_time: "6:00 PM", ...values,
});
const task = (id, values) => ({
  id, title: id, status: "todo", eta_date: "2026-12-23", eta_time: "7:00 PM", assignees: ME, ...values,
});
const ids = (lists) => buildTodaysRows(lists, EXECUTIVE, NOW).map((row) => row.id);

describe("Today", () => {
  test("puts shoots, meetings, posts and tasks in the order of their times, without a time last", () => {
    const lists = {
      posts: [post("no-time", { to_be_posted_time: null }), post("post")],
      shoots: [{ id: "shoot", start_time: "10:00", end_time: "12:30", client_name: "Lotus", status: "booked" }],
      meetings: [{ id: "meeting", from_time: "3:00 PM", title: "Call", lead_id: "l" }],
      tasks: [task("task")],
    };
    expect(ids(lists)).toEqual(["shoot", "meeting", "post", "task", "no-time"]);
  });

  test("leaves out what already stands in Needs attention", () => {
    const posts = [post("late", { to_be_posted_time: "1:30 PM" }), post("changes", { status: "changes_suggested" })];
    expect(ids({ posts, tasks: [task("late-task", { eta_time: "11:00 AM" })] })).toEqual([]);
  });

  test("keeps a posted post, and leaves out other days and the tasks of others", () => {
    const posts = [post("posted", { status: "posted", to_be_posted_time: "9:00 AM" }), post("old", { to_be_posted_date: "2026-12-22" })];
    const tasks = [task("tomorrow", { eta_date: "2026-12-24" }), task("followed", { assignees: [{ team_member_id: "x" }] })];
    expect(ids({ posts, tasks })).toEqual(["posted"]);
  });

  test("writes the time of a shoot with AM and PM", () => {
    expect(["00:15", "09:30", "12:00", "14:30"].map(toTimeText)).toEqual(["12:15 AM", "9:30 AM", "12:00 PM", "2:30 PM"]);
  });
});
