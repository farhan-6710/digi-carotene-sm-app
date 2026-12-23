import { describe, expect, test } from "vitest";

import { filterContents, getContentStatus, waitsForPerson } from "@/utils/production-plans/contentStatus";
import { CLIENT_PLAN_ACCESS, getTeamPlanAccess, GUEST_PLAN_ACCESS } from "@/utils/production-plans/planAccess";
import { getPlanProgress } from "@/utils/production-plans/planProgress";

const plan = { manager_id: "ben", shoot_incharge_id: "chitra" };
const manager = getTeamPlanAccess({ role: "manager", memberId: "ben" }, plan);
const incharge = getTeamPlanAccess({ role: "editor", memberId: "chitra" }, plan);
const writer = getTeamPlanAccess({ role: "sm_executive", memberId: "dev" }, plan);

const make = (managerAnswer, inchargeAnswer, clientAnswer, rest = {}) => ({
  id: "c1",
  manager_approval: managerAnswer,
  shoot_incharge_approval: inchargeAnswer,
  client_approval: clientAnswer,
  shoot_completed: false,
  moved_to_post_id: null,
  ...rest,
});
const APPROVED = ["approved", "approved", "approved"];

describe("who may give which approval", () => {
  test("a manager may change all three, the shoot incharge only their own, a writer and a guest none", () => {
    expect(manager.changeableApprovals).toHaveLength(3);
    expect(incharge.changeableApprovals).toEqual(["shoot_incharge_approval"]);
    expect(CLIENT_PLAN_ACCESS.changeableApprovals).toEqual(["client_approval"]);
    expect([...writer.changeableApprovals, ...GUEST_PLAN_ACCESS.changeableApprovals]).toEqual([]);
  });

  test("a writer who is not on the plan as manager or shoot incharge can't complete the shoot", () => {
    expect([manager, incharge, writer].map((access) => access.canCompleteShoot)).toEqual([true, true, false]);
  });
});

describe("whose turn it is", () => {
  test("names everyone who has not answered, and says you to the person looking", () => {
    const content = make("pending", "pending", "pending");
    expect(getContentStatus(content, manager).label).toBe("Waiting for you, shoot incharge and client");
    expect(getContentStatus(content, GUEST_PLAN_ACCESS).label).toBe("Waiting for manager, shoot incharge and client");
  });

  test("a rejection comes before what still waits, and is the turn of the writer, not of the manager", () => {
    const content = make("approved", "pending", "rejected");
    expect(getContentStatus(content, writer)).toMatchObject({ label: "Rejected by client", needsYou: true });
    expect(waitsForPerson(content, manager)).toBe(false);
  });

  test("nothing waits once the shoot is completed, also when an approval was taken back", () => {
    const content = make("pending", "approved", "approved", { shoot_completed: true });
    expect(waitsForPerson(content, manager)).toBe(false);
    expect(getContentStatus(content, manager).label).toBe("Shot");
  });

  test("the filter shows only open contents that wait for that person", () => {
    const contents = [make("pending", "approved", "pending"), make("approved", "approved", "pending", { shoot_completed: true })];
    expect(filterContents(contents, "client")).toEqual([contents[0]]);
    expect(filterContents(contents, "ready")).toEqual([]);
  });
});

describe("the progress of a plan", () => {
  const label = (contents) => getPlanProgress(contents, writer).label;
  const shot = make(...APPROVED, { shoot_completed: true });
  const moved = make(...APPROVED, { shoot_completed: true, moved_to_post_id: "p1" });

  test("goes from approved to shot to Posts", () => {
    expect(label([])).toBe("No contents yet");
    expect(label([make(...APPROVED), make("pending", "approved", "approved")])).toBe("1 of 2 approved");
    expect(label([make(...APPROVED)])).toBe("Ready to shoot");
    expect(label([make(...APPROVED), shot])).toBe("1 of 2 shot");
    expect(label([shot, shot])).toBe("All shot");
    expect(label([shot, moved])).toBe("1 of 2 in Posts");
    expect(label([moved])).toBe("All in Posts");
  });
});
