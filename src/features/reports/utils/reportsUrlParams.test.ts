import { describe, expect, test } from "bun:test";

import {
  buildReportRangeSearchParams,
  buildReportStatusSearchParams,
  parseReportDateRangeFromSearchParams,
  parseReportStatusFilterFromSearchParams,
} from "@/features/reports/utils/reportsUrlParams";
import { buildClientReportPath, buildReportsListPath } from "@/features/reports/utils/reportsPaths";

const params = (query: string) => new URLSearchParams(query);

describe("parseReportDateRangeFromSearchParams", () => {
  test("needs a valid from date", () => {
    expect(parseReportDateRangeFromSearchParams(params(""))).toBeUndefined();
    expect(parseReportDateRangeFromSearchParams(params("from=nope"))).toBeUndefined();
  });

  test("reads from and an optional to", () => {
    expect(parseReportDateRangeFromSearchParams(params("from=2026-03-01&to=2026-03-31"))).toEqual({
      from: new Date(2026, 2, 1),
      to: new Date(2026, 2, 31),
    });
    expect(parseReportDateRangeFromSearchParams(params("from=2026-03-01"))).toEqual({
      from: new Date(2026, 2, 1),
      to: undefined,
    });
  });
});

describe("parseReportStatusFilterFromSearchParams", () => {
  test("shows all when the param is missing or has no known status", () => {
    expect(parseReportStatusFilterFromSearchParams(params(""))).toEqual({ showAll: true, statuses: [] });
    expect(parseReportStatusFilterFromSearchParams(params("status=bogus"))).toEqual({
      showAll: true,
      statuses: [],
    });
  });

  test("keeps known statuses, trimmed", () => {
    expect(parseReportStatusFilterFromSearchParams(params("status=posted,%20scheduled,bogus"))).toEqual({
      showAll: false,
      statuses: ["posted", "scheduled"],
    });
  });
});

describe("buildReportRangeSearchParams", () => {
  test("sets both dates and keeps other params", () => {
    const range = { from: new Date(2026, 2, 1), to: new Date(2026, 2, 5) };
    expect(buildReportRangeSearchParams(range, params("status=posted")).toString()).toBe(
      "status=posted&from=2026-03-01&to=2026-03-05",
    );
  });

  test("drops to when only from is set, and both when cleared", () => {
    const existing = params("from=2026-01-01&to=2026-01-02");
    expect(buildReportRangeSearchParams({ from: new Date(2026, 2, 1) }, existing).toString()).toBe(
      "from=2026-03-01",
    );
    expect(buildReportRangeSearchParams(undefined, existing).toString()).toBe("");
  });
});

describe("buildReportStatusSearchParams", () => {
  test("writes the statuses, or removes the param for all", () => {
    const existing = params("from=2026-03-01&status=posted");
    expect(
      buildReportStatusSearchParams({ showAll: false, statuses: ["posted", "scheduled"] }, existing).toString(),
    ).toBe("from=2026-03-01&status=posted%2Cscheduled");
    expect(buildReportStatusSearchParams({ showAll: true, statuses: [] }, existing).toString()).toBe(
      "from=2026-03-01",
    );
  });
});

describe("report paths", () => {
  test("carry only from, to and status", () => {
    const current = params("tab=x&from=2026-03-01&status=posted");
    expect(buildReportsListPath(current)).toBe("/team-portal/reports?from=2026-03-01&status=posted");
    expect(buildClientReportPath("Acme", current)).toBe(
      "/team-portal/reports/Acme?from=2026-03-01&status=posted",
    );
  });

  test("have no query when nothing is set", () => {
    expect(buildReportsListPath(params("tab=x"))).toBe("/team-portal/reports");
    expect(buildClientReportPath("Acme", params(""))).toBe("/team-portal/reports/Acme");
  });
});
