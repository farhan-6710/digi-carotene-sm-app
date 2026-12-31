import { describe, expect, test } from "vitest";

import { DEFAULT_PERIOD } from "@/constants/shared/periods";
import { countFollowersBefore, getChangePercent, getPeriodBefore, hasNumbersIn } from "@/utils/results/social-media/comparePeriods";
import { readPeriodParam, toPeriodParam } from "@/utils/results/social-media/periodParam";

describe("the period in the address", () => {
  test("every kind of period comes back as it was", () => {
    const texts = ["all", "last_month", "2026-02", "2026-11-01_2026-11-20"];
    expect(texts.map((text) => toPeriodParam(readPeriodParam(text)))).toEqual(texts);
  });

  test("a text that is no period gives the default", () => {
    for (const text of ["", "hello", "2026-13", "2026-11-20_2026-11-01", "2026-11-01"]) {
      expect(readPeriodParam(text)).toEqual(DEFAULT_PERIOD);
    }
  });
});

describe("the period before", () => {
  test("has as many days as the period has numbers for", () => {
    expect(getPeriodBefore({ from: "2026-12-01", to: "2026-12-31" }, "2026-12-23")).toEqual({
      from: "2026-11-08",
      to: "2026-11-30",
      days: 23,
    });
  });

  test("is missing for all days, a period without numbers yet and days we never loaded", () => {
    expect(getPeriodBefore({ from: null, to: null }, "2026-12-23")).toBeNull();
    expect(getPeriodBefore({ from: "2026-12-01", to: "2026-12-31" }, undefined)).toBeNull();
    expect(getPeriodBefore({ from: "2026-12-24", to: "2026-12-31" }, "2026-12-23")).toBeNull();
    expect(getPeriodBefore({ from: "2026-10-01", to: "2026-12-31" }, "2026-12-23")).toBeNull();
  });
});

test("a period has no numbers when it starts after the last day with numbers, or without any update", () => {
  const JANUARY = { from: "2027-01-01", to: "2027-01-31" };
  expect(hasNumbersIn(JANUARY, "2026-12-31")).toBe(false);
  expect(hasNumbersIn(JANUARY, "2027-01-01")).toBe(true);
  expect(hasNumbersIn({ from: null, to: null }, "2026-12-31")).toBe(true);
  expect(hasNumbersIn(JANUARY, null)).toBe(false);
});

describe("the change", () => {
  test("is a whole percent, and unknown when there was nothing before", () => {
    expect(getChangePercent(150, 100)).toBe(50);
    expect(getChangePercent(0, 40)).toBe(-100);
    expect(getChangePercent(5, 0)).toBeNull();
  });

  test("of followers takes as many of the last days before, and is unknown when some are missing", () => {
    const day = (gained) => ({ followers_gained: gained });
    expect(countFollowersBefore([day(1), day(1)], [day(100), day(2), day(3)])).toBe(5);
    expect(countFollowersBefore([day(1), day(1)], [day(2)])).toBeUndefined();
    expect(countFollowersBefore([], [day(2)])).toBeUndefined();
  });
});
