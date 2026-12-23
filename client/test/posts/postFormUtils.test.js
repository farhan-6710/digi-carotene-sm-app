import { describe, expect, test } from "vitest";

import {
  findPostDateProblem,
  isPlannedInPast,
  hasRequiredPostFields,
  moveToNextDay,
  newPostForm,
  toPostData,
  toPostForm,
  toStatusValues,
} from "@/utils/posts/postFormUtils";

const POST = {
  project_id: "p1",
  project_name: "Acme",
  client_name: "Acme Ltd",
  post_title: null,
  post_type: "reel",
  socials: null,
  post_links: null,
  to_be_posted_date: "2026-01-05",
  to_be_posted_time: "10:00 am",
  posted_date: "2026-01-05",
  posted_time: "10:30 AM",
  status: "posted",
};
const tenOn = (day) => ({ year: 2026, month: 1, day, time: "10:00 AM" });

describe("moveToNextDay", () => {
  test("moves to the next day across a month end and keeps the time", () => {
    const form = { ...newPostForm(new Date(2026, 0, 31)), toBePostedOn: { year: 2026, month: 1, day: 31, time: "9:00 AM" } };
    expect(moveToNextDay(form).toBePostedOn).toEqual({ year: 2026, month: 2, day: 1, time: "9:00 AM" });
  });

  test("clears the posted date", () => {
    const form = { ...newPostForm(new Date(2026, 0, 5)), postedOn: tenOn(5) };
    expect(moveToNextDay(form).postedOn).toBeNull();
  });
});

describe("hasRequiredPostFields", () => {
  test("needs a project and a scheduled time", () => {
    const form = newPostForm(new Date(2026, 0, 5), { projectId: "p1", projectName: "Acme" });
    expect(hasRequiredPostFields(form)).toBe(true);
    expect(hasRequiredPostFields({ ...form, projectId: "" })).toBe(false);
    expect(hasRequiredPostFields({ ...form, toBePostedOn: { ...form.toBePostedOn, time: "" } })).toBe(false);
  });
});

test("a saved post goes through the form unchanged", () => {
  const form = toPostForm(POST);
  expect(form).toMatchObject({ projectName: "Acme (Acme Ltd)", postTitle: "", socials: [], toBePostedOn: tenOn(5) });
  expect(toPostData(form)).toEqual({
    projectId: "p1",
    postTitle: null,
    postType: "reel",
    socials: null,
    postLinks: {},
    toBePostedOn: { date: "2026-01-05", time: "10:00 AM" },
    posted: { date: "2026-01-05", time: "10:30 AM" },
    status: "posted",
  });
});

test("only a posted post sends its posted date", () => {
  expect(toPostData({ ...toPostForm(POST), status: "scheduled" }).posted).toBeNull();
});

test("a posted date needs a time too, but may be left empty", () => {
  const form = toPostForm(POST);
  const withoutTime = { ...tenOn(5), time: "" };
  expect(findPostDateProblem(form)).toBeNull();
  expect(findPostDateProblem({ ...form, postedOn: null })).toBeNull();
  expect(findPostDateProblem({ ...form, postedOn: withoutTime })).toBe('Pick a day and a time for "Posted on", or clear it.');
  expect(findPostDateProblem({ ...form, postedOn: withoutTime, status: "scheduled" })).toBeNull();
  expect(findPostDateProblem({ ...form, toBePostedOn: withoutTime })).toBe("Pick a day and a time for the post.");
});

test("an edit keeps the posted time of a post that went out between the listed times", () => {
  const form = toPostForm({ ...POST, posted_time: "6:07 PM" });
  expect(toPostData(form).posted).toEqual({ date: "2026-01-05", time: "6:07 PM" });
});

test("the status posted starts with the time now, and every other status clears it", () => {
  const now = new Date(2026, 0, 6, 14, 7);
  const form = { ...toPostForm(POST), postedOn: null };
  expect(toStatusValues(form, "posted", now).postedOn).toEqual({ year: 2026, month: 1, day: 6, time: "2:07 PM" });
  expect(toStatusValues({ ...form, postedOn: tenOn(5) }, "posted", now).postedOn).toEqual(tenOn(5));
  expect(toStatusValues({ ...form, postedOn: tenOn(5) }, "approved", now).postedOn).toBeNull();
});

test("a planned time is in the past once it is over", () => {
  expect(isPlannedInPast({ toBePostedOn: tenOn(5) }, new Date(2026, 0, 5, 10, 1))).toBe(true);
  expect(isPlannedInPast({ toBePostedOn: tenOn(5) }, new Date(2026, 0, 5, 9, 59))).toBe(false);
});
