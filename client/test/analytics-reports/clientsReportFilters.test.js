import { describe, expect, test } from "vitest";

import {
  readReportRange,
  readReportStatuses,
  withReportRange,
  withReportStatuses,
} from "@/utils/analytics-reports/clientsReportFilters";

const params = (query) => new URLSearchParams(query);
const MARCH_1 = new Date(2026, 2, 1);
const MARCH_5 = new Date(2026, 2, 5);

describe("the days in the address of a report", () => {
  test("need a valid from date", () => {
    for (const query of ["", "from=nope", "from=2026-02-30", "to=2026-03-05"]) {
      expect(readReportRange(params(query))).toBeNull();
    }
  });

  test("go from the first to the last day", () => {
    expect(readReportRange(params("from=2026-03-01&to=2026-03-05"))).toEqual({ from: MARCH_1, to: MARCH_5 });
  });

  test("are one day without an end date, with a wrong one, and with one before the start", () => {
    for (const query of ["from=2026-03-01", "from=2026-03-01&to=nope", "from=2026-03-01&to=2026-02-01"]) {
      expect(readReportRange(params(query))).toEqual({ from: MARCH_1, to: MARCH_1 });
    }
  });

  test("are written over the old ones and keep the statuses", () => {
    const next = withReportRange(params("status=posted&from=2026-01-01&to=2026-01-02"), { from: MARCH_1, to: MARCH_5 });
    expect(next.toString()).toBe("status=posted&from=2026-03-01&to=2026-03-05");
  });
});

describe("the statuses in the address of a report", () => {
  test("are all of them when none is given or known", () => {
    expect(readReportStatuses(params(""))).toEqual([]);
    expect(readReportStatuses(params("status=bogus"))).toEqual([]);
  });

  test("keep the known ones, trimmed and once each", () => {
    expect(readReportStatuses(params("status=posted,%20scheduled,bogus,posted"))).toEqual(["posted", "scheduled"]);
  });

  test("are written next to the days, and removed for all", () => {
    const address = params("from=2026-03-01&status=posted");
    expect(withReportStatuses(address, ["posted", "scheduled"]).toString()).toBe(
      "from=2026-03-01&status=posted%2Cscheduled",
    );
    expect(withReportStatuses(address, []).toString()).toBe("from=2026-03-01");
  });
});
