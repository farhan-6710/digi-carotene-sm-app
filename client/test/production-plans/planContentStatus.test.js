import { describe, expect, test } from "vitest";

import { filterContents, getContentStatus, waitsForPerson } from "@/utils/production-plans/planContentStatus";
import { CLIENT_PLAN_ACCESS, getTeamPlanAccess, GUEST_PLAN_ACCESS } from "@/utils/production-plans/productionPlanAccess";
import { getPlanProgress } from "@/utils/production-plans/productionPlanProgress";

const plan = { manager_id: "ben", shoot_incharge_id: "chitra" };
const manager = getTeamPlanAccess({ memberId: "ben", isApprover: true, canEditContents: true, canAddPosts: true }, plan);
const incharge = getTeamPlanAccess({ memberId: "chitra", isApprover: false, canEditContents: true, canAddPosts: false }, plan);
const writer = getTeamPlanAccess({ memberId: "dev", isApprover: false, canEditContents: true, canAddPosts: true }, plan);
const noRole = { isApprover: false, canEditContents: false, canAddPosts: false };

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

  test("the shoot incharge and the manager of a plan keep their own part, also when their role allows nothing", () => {
    const [asIncharge, asManager] = ["chitra", "ben"].map((memberId) => getTeamPlanAccess({ ...noRole, memberId }, plan));
    expect(asIncharge).toMatchObject({ changeableApprovals: ["shoot_incharge_approval"], canCompleteShoot: true });
    expect(asManager).toMatchObject({ changeableApprovals: [], canCompleteShoot: true, canEditContents: false });
  });

  test("an editor who is the shoot incharge can complete the shoot, but not put the content in the calendar", () => {
    expect([manager, incharge, writer].map((access) => access.canAddPosts)).toEqual([true, false, true]);
    expect([CLIENT_PLAN_ACCESS, GUEST_PLAN_ACCESS].map((access) => access.canAddPosts)).toEqual([false, false]);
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

describe("the words for a client", () => {
  const labelFor = (content) => getContentStatus(content, CLIENT_PLAN_ACCESS).label;

  test("are their own turn first, also when the manager rejected it", () => {
    const content = make("rejected", "pending", "pending");
    expect(getContentStatus(content, CLIENT_PLAN_ACCESS)).toMatchObject({ label: "Waiting for you", needsYou: true });
  });

  test("never say rejected, and tell that the team works on it when nothing waits for them", () => {
    expect(labelFor(make("approved", "approved", "rejected"))).toBe("You asked for a change");
    expect(labelFor(make("pending", "approved", "approved"))).toBe("We are checking it");
    expect(labelFor(make("approved", "rejected", "approved"))).toBe("We are changing it");
    expect(labelFor(make(...APPROVED))).toBe("Ready to shoot");
  });

  test("change nothing for the team and a guest", () => {
    const content = make("approved", "approved", "rejected");
    expect([manager, GUEST_PLAN_ACCESS].map((access) => getContentStatus(content, access).label)).toEqual([
      "Rejected by client",
      "Rejected by client",
    ]);
  });

  test("put every open content in exactly one of their four lists", () => {
    const answers = ["pending", "approved", "rejected"];
    const all = answers.flatMap((a) => answers.flatMap((b) => answers.map((c) => make(a, b, c))));
    const lists = ["client", "changes", "team", "ready"].map((show) => filterContents(all, show));
    expect(lists.flat()).toHaveLength(all.length);
    expect(new Set(lists.flat()).size).toBe(all.length);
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
