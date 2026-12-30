import { describe, expect, test } from "vitest";

import { waitsForPerson } from "@/utils/production-plans/planContentStatus";
import { getTeamPlanAccess } from "@/utils/production-plans/productionPlanAccess";
import { groupPlans, sortPlansByShoot } from "@/utils/production-plans/productionPlanList";
import { daysAwayText, formatShootDay, isPastShoot } from "@/utils/production-plans/shootDay";

const now = new Date(2026, 11, 23);
const ANSWERS = ["pending", "approved", "rejected"];

test("the next shoot comes first, then the past ones, newest first", () => {
  const plans = ["2026-11-01", "2027-01-05", "2026-12-01", "2026-12-23"].map((shoot_date) => ({ shoot_date }));
  expect(sortPlansByShoot(plans, now).map((plan) => plan.shoot_date)).toEqual([
    "2026-12-23",
    "2027-01-05",
    "2026-12-01",
    "2026-11-01",
  ]);
});

test("a shoot day reads as words, with the year only when it is another one", () => {
  expect([formatShootDay("2026-12-26", now), formatShootDay("2027-01-05", now)]).toEqual([
    "Sat, Dec 26",
    "Tue, Jan 5, 2027",
  ]);
  expect(["2026-12-23", "2026-12-24", "2026-12-30", "2026-12-20"].map((day) => daysAwayText(day, now))).toEqual([
    "Today",
    "Tomorrow",
    "In 7 days",
    "3 days ago",
  ]);
});

describe("the plans that wait for a person", () => {
  // One plan for every mix of answers, open and shot
  const plans = ANSWERS.flatMap((manager) =>
    ANSWERS.flatMap((incharge) =>
      [false, true].map((shot) => ({
        id: `${manager}-${incharge}-${shot}`,
        shoot_date: "2026-12-26",
        manager_id: "ben",
        shoot_incharge_id: "chitra",
        contents: [
          {
            id: "c",
            manager_approval: manager,
            shoot_incharge_approval: incharge,
            client_approval: "approved",
            shoot_completed: shot,
            moved_to_post_id: null,
          },
        ],
      })),
    ),
  );

  test("the Dashboard, the choices above the list and the orange marks in it all count the same plans", () => {
    for (const person of [
      { memberId: "ben", isApprover: true, canEditContents: true },
      { memberId: "chitra", isApprover: true, canEditContents: true },
      { memberId: "chitra", isApprover: false, canEditContents: true },
      { memberId: "chitra", isApprover: false, canEditContents: false },
      { memberId: "dev", isApprover: false, canEditContents: true },
    ]) {
      const groups = groupPlans(plans, person);
      const waiting = plans.filter((plan) =>
        plan.contents.some((content) => waitsForPerson(content, getTeamPlanAccess(person, plan))),
      );
      expect(new Set([...groups.approve, ...groups.rejected])).toEqual(new Set(waiting));
    }
  });
});

test("a shoot is over from the day after, and never without a day", () => {
  const isOver = (shoot_date) => isPastShoot({ shoot_date }, now);
  expect(["2026-12-22", "2026-12-23", "2026-12-24", null].map(isOver)).toEqual([true, false, false, false]);
});
