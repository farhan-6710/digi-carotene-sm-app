import { expect, test } from "vitest";

import { CLIENT_PLAN_ACCESS, getTeamPlanAccess, GUEST_PLAN_ACCESS } from "@/utils/production-plans/productionPlanAccess";
import { getPlanNextStep } from "@/utils/production-plans/productionPlanNextStep";
import { getPlanStepNames } from "@/utils/production-plans/productionPlanProgress";

const plan = { manager_id: "ben", shoot_incharge_id: "chitra" };
const manager = getTeamPlanAccess({ memberId: "ben", isApprover: true, canEditContents: true, canAddPosts: true }, plan);
const writer = getTeamPlanAccess({ memberId: "dev", isApprover: false, canEditContents: true, canAddPosts: true }, plan);
const reader = getTeamPlanAccess({ memberId: "eva", isApprover: false, canEditContents: false }, plan);

const make = (managerAnswer, inchargeAnswer, clientAnswer, rest = {}) => ({
  manager_approval: managerAnswer,
  shoot_incharge_approval: inchargeAnswer,
  client_approval: clientAnswer,
  shoot_completed: false,
  moved_to_post_id: null,
  ...rest,
});
const ready = make("approved", "approved", "approved");
const shot = { ...ready, shoot_completed: true };
const moved = { ...shot, moved_to_post_id: "p1" };

test("only the person who has to approve gets the button, with exactly the contents that wait for them", () => {
  const waiting = make("approved", "approved", "pending");
  const step = getPlanNextStep([ready, waiting], CLIENT_PLAN_ACCESS);
  expect(step).toEqual({ text: "1 content waits for your approval.", action: "approve", contents: [waiting] });
  expect(getPlanNextStep([ready, waiting], manager)).toEqual({ text: "Approvals missing: client 1." });
  expect(getPlanNextStep([ready, waiting], GUEST_PLAN_ACCESS).action).toBeUndefined();
});

test("a rejected content is the turn of the writer, and the manager only reads about it", () => {
  const rejected = make("approved", "pending", "rejected");
  expect(getPlanNextStep([rejected], writer)).toMatchObject({ action: "change", contents: [rejected] });
  expect(getPlanNextStep([rejected], manager)).toEqual({
    text: "1 content is rejected and has to be changed. Approvals missing: shoot incharge 1.",
  });
});

test("a client never reads the word rejected", () => {
  expect(getPlanNextStep([make("rejected", "approved", "approved")], CLIENT_PLAN_ACCESS).text).toBe(
    "You have approved everything. We still check 1 content.",
  );
  expect(getPlanNextStep([make("approved", "approved", "rejected")], CLIENT_PLAN_ACCESS).text).toBe(
    "You asked for a change in 1 content. We are working on it.",
  );
});

test("after the approvals come the shoot, then Posts", () => {
  const textFor = (contents) => getPlanNextStep(contents, manager).text;
  expect(textFor([ready, shot])).toMatch("After the shoot");
  expect(textFor([shot, moved])).toMatch("pick when the contents are posted");
  expect(textFor([moved])).toMatch("Nothing is left");
});

test("only who may edit the contents is asked to add contents to an empty plan", () => {
  expect(getPlanNextStep([], writer).action).toBe("add");
  expect(getPlanNextStep([], CLIENT_PLAN_ACCESS).action).toBeUndefined();
});

test("someone who may not edit the contents is not asked to add or change any", () => {
  expect(getPlanNextStep([], reader)).toEqual({ text: "No contents yet." });
  expect(getPlanNextStep([make("approved", "approved", "rejected")], reader).action).toBeUndefined();
});

test("each step counts what is through it, and what is shot counts as approved", () => {
  const contents = [make("pending", "approved", "approved"), ready, { ...shot, client_approval: "pending" }, moved];
  expect(getPlanStepNames(contents)).toEqual(["Approved 3 of 4", "Shot 2 of 4", "In Posts 1 of 4"]);
});
