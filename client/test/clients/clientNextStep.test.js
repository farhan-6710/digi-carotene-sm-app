import { expect, test } from "vitest";

import { getClientNextStep } from "@/utils/clients/clientNextStep";

const now = new Date(2026, 11, 23, 12);
const client = { id: "client-1", is_active: true, lifecycle: "active", renewal_date: null };
const latePost = { id: "late", status: "editing", to_be_posted_date: "2026-12-20" };
const nextPost = { id: "next", status: "scheduled", to_be_posted_date: "2026-12-28", post_title: "New year" };
const shoot = { id: "shoot", plan_name: "January shoot", shoot_date: "2026-12-26" };
const all = { client, posts: [], plans: [], hasProjects: true, smProject: { id: "p1", project_name: "Bloom" } };

test("late posts come before a late renewal", () => {
  const step = getClientNextStep({ ...all, client: { ...client, renewal_date: "2026-12-01" }, posts: [latePost] }, now);
  expect(step).toMatchObject({ text: "1 post is late.", action: "See late posts" });
});

test("a renewal that is late or soon opens the form of the client", () => {
  for (const renewal_date of ["2026-12-01", "2027-01-10"]) {
    const step = getClientNextStep({ ...all, client: { ...client, renewal_date } }, now);
    expect(step.action).toBe("Set new date");
    expect(step.to).toBeUndefined();
  }
});

test("a client without a project needs one first", () => {
  expect(getClientNextStep({ ...all, hasProjects: false, smProject: undefined }, now).action).toBe("Go to projects");
});

test("the next post or shoot is the next step, whichever is first", () => {
  expect(getClientNextStep({ ...all, posts: [nextPost], plans: [shoot] }, now).to).toContain("shoot");
  expect(getClientNextStep({ ...all, posts: [nextPost] }, now).text).toBe("New year goes out in 5 days.");
});

test("with nothing planned, posts are added to the social media project", () => {
  expect(getClientNextStep(all, now).to).toContain("project=p1");
  expect(getClientNextStep({ ...all, smProject: undefined }, now)).toBeNull();
});

test("posts that did not load never read as nothing planned", () => {
  expect(getClientNextStep({ ...all, posts: undefined }, now)).toBeNull();
});

test("a client who has left has no next step", () => {
  expect(getClientNextStep({ ...all, client: { ...client, is_active: false }, posts: [latePost] }, now)).toBeNull();
  expect(getClientNextStep({ ...all, client: { ...client, lifecycle: "churned" }, posts: [latePost] }, now)).toBeNull();
});
