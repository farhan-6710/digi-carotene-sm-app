import { describe, expect, it } from "vitest";

import {
  auditDaysToPeriod,
  periodToAuditDays,
  readAuditFilters,
  readAuditPage,
  withAuditFilters,
  withAuditPage,
} from "@/utils/settings/auditLogFilters";

const address = (text) => new URLSearchParams(text);

describe("the filters of the audit log", () => {
  it("are read from the address", () => {
    expect(readAuditFilters(address("tab=audit&entity=lead&from=2026-01-01"))).toEqual({
      actor: null,
      entity: "lead",
      action: null,
      from: "2026-01-01",
      to: null,
    });
  });

  it("go back to the first page when one changes, and keep the open tab", () => {
    const next = withAuditFilters(address("tab=audit&entity=lead&page=4"), { action: "stage" });
    expect(next.toString()).toBe("tab=audit&entity=lead&action=stage");
  });

  it("leave the address when they are cleared", () => {
    expect(withAuditFilters(address("tab=audit&entity=lead"), { entity: null }).toString()).toBe("tab=audit");
  });
});

describe("the page of the audit log", () => {
  it("is the first one when the address has a broken value", () => {
    expect(["page=3", "page=-2", "page=abc", ""].map((text) => readAuditPage(address(text)))).toEqual([3, 0, 0, 0]);
  });

  it("is in the address, except the first one", () => {
    expect(withAuditPage(address("tab=audit&entity=lead"), 2).toString()).toBe("tab=audit&entity=lead&page=2");
    expect(withAuditPage(address("tab=audit&page=2"), 0).toString()).toBe("tab=audit");
  });
});

describe("the days of the audit log", () => {
  it("come back from the address as they were picked", () => {
    const days = { from: "2026-12-01", to: "2026-12-23" };
    expect(periodToAuditDays(auditDaysToPeriod(days))).toEqual(days);
  });

  it("are the first and last day of a month, and nothing for all", () => {
    expect(periodToAuditDays({ mode: "month", year: 2026, month: 2 })).toEqual({ from: "2026-02-01", to: "2026-02-28" });
    expect(periodToAuditDays({ mode: "all" })).toEqual({ from: null, to: null });
  });

  it("are not shown as a period when one of them is missing or broken", () => {
    expect(auditDaysToPeriod({ from: "2026-12-01", to: null })).toBeNull();
    expect(auditDaysToPeriod({ from: "2026-13-01", to: "2026-12-23" })).toBeNull();
  });
});
