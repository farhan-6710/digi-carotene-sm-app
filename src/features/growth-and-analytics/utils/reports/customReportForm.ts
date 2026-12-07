import {
  CUSTOM_REPORT_MAX_ACCOUNTS,
  type CustomReportKind,
  type CustomReportPeriodId,
} from "@/features/growth-and-analytics/constants/reports/customReport";
import type { CustomReportFormState } from "@/features/growth-and-analytics/types/customReport";
import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";
import { resolveCustomReportPeriod } from "@/features/growth-and-analytics/utils/reports/customReportPeriod";

function defaultPlatform(kind: CustomReportKind): GrowthPlatform | AdAccountKind {
  return kind === "organic" ? "instagram" : "meta_ads";
}

/** New report kind: default platform for it, accounts cleared. */
export function withKind(prev: CustomReportFormState, kind: CustomReportKind): CustomReportFormState {
  return {
    ...prev,
    kind,
    platform: defaultPlatform(kind),
    selectedAccountIds: [],
  };
}

export function withPlatform(
  prev: CustomReportFormState,
  platform: GrowthPlatform | AdAccountKind,
): CustomReportFormState {
  return {
    ...prev,
    platform,
    selectedAccountIds: [],
  };
}

/** Keeps at most the allowed number of accounts. */
export function withAccounts(prev: CustomReportFormState, ids: string[]): CustomReportFormState {
  return {
    ...prev,
    selectedAccountIds: ids.slice(0, CUSTOM_REPORT_MAX_ACCOUNTS),
  };
}

export function withPeriodId(prev: CustomReportFormState, periodId: CustomReportPeriodId): CustomReportFormState {
  if (periodId !== "custom") {
    return { ...prev, periodId };
  }
  // Prefill custom from the period the user was viewing — avoid today→today zeros.
  const resolved = resolveCustomReportPeriod(
    prev.periodId === "custom" ? "this_month" : prev.periodId,
    prev.startDate,
    prev.endDate,
  );
  return {
    ...prev,
    periodId,
    startDate: resolved.from,
    endDate: resolved.to,
  };
}
