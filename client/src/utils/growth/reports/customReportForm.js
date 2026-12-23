import {
  CUSTOM_REPORT_MAX_ACCOUNTS,
} from "@/constants/growth/reports/customReport";
import { resolveCustomReportPeriod } from "@/utils/growth/reports/customReportPeriod";

function defaultPlatform(kind) {
  return kind === "organic" ? "instagram" : "meta_ads";
}

// New report kind: default platform for it, accounts cleared
export function withKind(prev, kind) {
  return {
    ...prev,
    kind,
    platform: defaultPlatform(kind),
    selectedAccountIds: [],
  };
}

export function withPlatform(prev, platform) {
  return {
    ...prev,
    platform,
    selectedAccountIds: [],
  };
}

// Keeps at most the allowed number of accounts
export function withAccounts(prev, ids) {
  return {
    ...prev,
    selectedAccountIds: ids.slice(0, CUSTOM_REPORT_MAX_ACCOUNTS),
  };
}

// Another period. "Custom range" starts with the dates that were chosen before it
export function withPeriodId(prev, periodId) {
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
