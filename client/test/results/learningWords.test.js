import { describe, expect, test } from "vitest";

import { formatGap } from "@/utils/results/learning/gapStatus";
import {
  benchmarkSourceText,
  mainNumberText,
  otherNumberGroups,
  targetText,
} from "@/utils/results/learning/learningWords";

const MAIN = { key: "cost_per_result", label: "Cost per conversion", primary: true, current: 80, gap: -0.33, status: "off_track" };
const viewWith = (main, values) => ({
  kpis: [{ ...MAIN, ...main }],
  displayBenchmarkValues: { cost_per_result: 60 },
  currencyCode: "INR",
  benchmarkIsDefault: false,
  kpiConfig: { min_results: 10 },
  ...values,
});

test("the gap says better or worse", () => {
  expect([0.05, -0.32, 0, null].map(formatGap)).toEqual(["5% better", "32% worse", "as it should be", "—"]);
});

test("a target says which side is good", () => {
  expect(targetText("cost_per_result", { cost_per_result: 60 }, "INR")).toBe("₹60.00 or less");
  expect(targetText("ctr", { ctr: 0.014 }, "INR")).toBe("1.4% or more");
  expect(targetText("frequency", { frequency_min: 1.1, frequency_max: 1.7 }, "INR")).toBe("1.1 to 1.7");
  expect(targetText("ctr", null, "INR")).toBeNull();
});

describe("mainNumberText", () => {
  test("names what it is compared with", () => {
    expect(mainNumberText(viewWith({}))).toBe("Cost per conversion is ₹80.00, 33% worse than the benchmark (₹60.00 or less).");
    expect(mainNumberText(viewWith({}, { benchmarkIsDefault: true }))).toContain("33% worse than a usual day");
    expect(mainNumberText(viewWith({ gap: 0 }))).toContain("₹80.00, as it should be (");
  });

  test("says so when there is too little to compare", () => {
    expect(mainNumberText(viewWith({ current: null }))).toContain("no results");
    expect(mainNumberText(viewWith({ status: "not_enough_data" }))).toContain("It takes 10 conversions.");
    expect(mainNumberText(viewWith({}, { displayBenchmarkValues: null }))).toContain("nothing to compare it with yet");
  });
});

test("the other numbers are grouped by how they do, without empty groups", () => {
  const groups = otherNumberGroups([
    MAIN,
    { key: "ctr", label: "CTR", gap: 0.12, status: "on_track" },
    { key: "roas", label: "ROAS", gap: null, status: "not_enough_data" },
  ]);
  expect(groups.map((group) => [group.title, group.items])).toEqual([
    ["On track", ["CTR, 12% better"]],
    ["Not enough data", ["ROAS"]],
  ]);
});

test("a benchmark says where it comes from", () => {
  expect(benchmarkSourceText({ mode: "auto", method: "top3" })).toContain("3 best periods");
  expect(benchmarkSourceText({ mode: "manual" })).toBe("Typed in by the team.");
  expect(benchmarkSourceText({ mode: "client_target", agreed_with: "Leena", agreed_on: "2020-03-05" })).toBe(
    "Agreed with Leena on 5 Mar 2020.",
  );
  expect(benchmarkSourceText({ mode: "client_target", agreed_with: null })).toBe("Agreed with the client.");
});
