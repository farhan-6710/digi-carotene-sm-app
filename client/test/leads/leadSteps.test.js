import { expect, test } from "vitest";

import { DEFAULT_STAGE_CONFIG } from "@/constants/leads/leadStages";
import { getLeadSteps } from "@/utils/leads/leadStageRules";

const filled = (stage, stages = DEFAULT_STAGE_CONFIG) => getLeadSteps(stages, stage).done;

test("the steps of a lead show its win chance: 20% for each of the five", () => {
  expect(["new", "nurture", "contacted", "qualified", "meeting", "won"].map((stage) => filled(stage))).toEqual([0.25, 0.75, 1, 2, 2.75, 5]);
});

test("another win chance in the settings fills other steps", () => {
  expect(filled("nurture", [{ key: "nurture", probability: 60 }])).toBe(3);
});

test("a lost or junk lead has no steps", () => {
  expect(getLeadSteps(DEFAULT_STAGE_CONFIG, "lost")).toEqual({});
  expect(getLeadSteps(DEFAULT_STAGE_CONFIG, "junk")).toEqual({});
});
