import { statusOptions } from "@/features/posts-management/constants/postsManagement";
import {
  REPORT_FROM_PARAM,
  REPORT_STATUS_PARAM,
  REPORT_TO_PARAM,
} from "@/features/reports/constants/reportsUrlParams";
import { toReportDateString } from "@/features/reports/utils/reportsFormat";
import { parseUrlDateParam } from "@/shared/utils/urlDateParams";

export function parseReportDateParam(value) {
  return parseUrlDateParam(value);
}

export function parseReportDateRangeFromSearchParams(searchParams) {
  const from = parseReportDateParam(searchParams.get(REPORT_FROM_PARAM));
  if (!from) {
    return undefined;
  }

  const to = parseReportDateParam(searchParams.get(REPORT_TO_PARAM));

  return {
    from,
    to: to ?? undefined,
  };
}

export function parseReportStatusFilterFromSearchParams(searchParams) {
  const value = searchParams.get(REPORT_STATUS_PARAM);
  if (!value) {
    return { showAll: true, statuses: [] };
  }

  const parsed = value
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) =>
      statusOptions.includes(entry),
    );

  if (parsed.length === 0) {
    return { showAll: true, statuses: [] };
  }

  return { showAll: false, statuses: parsed };
}

function serializeReportStatuses(statuses) {
  return statuses.join(",");
}

export function buildReportRangeSearchParams(range, existing) {
  const params = new URLSearchParams(existing);

  if (range?.from) {
    params.set(REPORT_FROM_PARAM, toReportDateString(range.from));

    if (range.to) {
      params.set(REPORT_TO_PARAM, toReportDateString(range.to));
    } else {
      params.delete(REPORT_TO_PARAM);
    }
  } else {
    params.delete(REPORT_FROM_PARAM);
    params.delete(REPORT_TO_PARAM);
  }

  return params;
}

export function buildReportStatusSearchParams(filter, existing) {
  const params = new URLSearchParams(existing);

  if (filter.showAll) {
    params.delete(REPORT_STATUS_PARAM);
  } else {
    params.set(REPORT_STATUS_PARAM, serializeReportStatuses(filter.statuses));
  }

  return params;
}
