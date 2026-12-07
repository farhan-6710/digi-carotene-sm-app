import { describe, expect, test } from "bun:test";

import type { CustomReportFormState } from "@/features/growth-and-analytics/types/customReport";
import {
  withAccounts,
  withKind,
  withPeriodId,
  withPlatform,
} from "@/features/growth-and-analytics/utils/reports/customReportForm";

const FORM: CustomReportFormState = {
  kind: "organic",
  platform: "instagram",
  selectedAccountIds: ["a"],
  periodId: "this_month",
  startDate: "2026-03-10",
  endDate: "2026-03-10",
};

describe("custom report form transitions", () => {
  test("kind and platform changes clear accounts", () => {
    expect(withKind(FORM, "ad")).toMatchObject({ kind: "ad", platform: "meta_ads", selectedAccountIds: [] });
    expect(withPlatform(FORM, "facebook")).toMatchObject({ platform: "facebook", selectedAccountIds: [] });
  });

  test("accounts are capped", () => {
    const ids = Array.from({ length: 50 }, (_, index) => String(index));
    expect(withAccounts(FORM, ids).selectedAccountIds.length).toBeLessThan(50);
  });

  test("switching to custom prefills dates from the current period", () => {
    const next = withPeriodId(FORM, "custom");
    expect(next.periodId).toBe("custom");
    expect(next.startDate <= next.endDate).toBe(true);
    expect(withPeriodId(FORM, "last_month")).toEqual({ ...FORM, periodId: "last_month" });
  });
});
