import { describe, expect, test } from "vitest";

import {
  formatPlanDeliverables,
  hasRequiredPlanFields,
  toPlanData,
  toPlanForm,
} from "@/utils/production-plans/productionPlanForm";

const plan = {
  client_id: "c1",
  plan_name: "July shoot",
  plan_description: null,
  shoot_date: "2026-07-10",
  reels_count: 4,
  images_count: 0,
  carousels_count: 1,
  manager_id: "m1",
  shoot_incharge_id: "m2",
};

describe("the production plan form", () => {
  test("a saved plan comes back unchanged", () => {
    expect(toPlanData(toPlanForm(plan))).toEqual({ ...plan, plan_description: "" });
  });

  test("a new plan starts empty and can't be saved yet", () => {
    expect(hasRequiredPlanFields(toPlanForm(null))).toBe(false);
    expect(hasRequiredPlanFields(toPlanForm(plan))).toBe(true);
    expect(hasRequiredPlanFields({ ...toPlanForm(plan), planName: " " })).toBe(false);
  });

  test("an empty count is not sent as 0, so the server can refuse it", () => {
    expect(toPlanData({ ...toPlanForm(plan), reelsCount: "" }).reels_count).toBeNaN();
  });
});

test("formatPlanDeliverables names only what is planned", () => {
  expect(formatPlanDeliverables(plan)).toBe("4\u00a0reels, 1\u00a0carousel");
  expect(formatPlanDeliverables({ ...plan, reels_count: 0, images_count: 2, carousels_count: 0 })).toBe("2\u00a0images");
  expect(formatPlanDeliverables({ reels_count: 0, images_count: 0, carousels_count: 0 })).toBe("");
});
