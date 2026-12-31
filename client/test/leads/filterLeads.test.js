import { describe, expect, test } from "vitest";

import { DEFAULT_LEAD_FILTERS } from "@/constants/leads/leadList";
import { filterLeads } from "@/utils/leads/matchingLeads";
import { makeTestLead } from "./leadTestFixtures";
import { datePresetStart, istDayStart } from "@/utils/leads/leadDateFilter";

// 3 Dec 2026, 19:23 IST (Thursday).
const NOW = new Date("2026-12-03T13:53:00.000Z");

function filters(patch) {
  return { ...DEFAULT_LEAD_FILTERS, ...patch };
}

const ids = (rows) => rows.map((row) => row.id);

describe("IST date presets", () => {
  test("today starts at IST midnight", () => {
    expect(istDayStart(NOW).toISOString()).toBe("2026-12-02T18:30:00.000Z");
  });

  test("this week starts Monday IST, this month on the 1st", () => {
    expect(datePresetStart("this_week", NOW)?.toISOString()).toBe("2026-11-29T18:30:00.000Z");
    expect(datePresetStart("this_month", NOW)?.toISOString()).toBe("2026-11-30T18:30:00.000Z");
    expect(datePresetStart("all", NOW)).toBeNull();
  });
});

describe("filterLeads", () => {
  const leads = [
    makeTestLead({ id: "a", stage: "new", owner_id: "me-id", source: "meta_ads", created_at: "2026-12-03T05:00:00.000Z" }),
    makeTestLead({ id: "b", stage: "won", owner_id: "other", service_interest: ["seo"], created_at: "2026-10-01T00:00:00.000Z" }),
    makeTestLead({ id: "c", stage: "contacted", owner_id: "other", next_follow_up_at: "2026-12-01T05:00:00.000Z", name: "Ravi Kumar" }),
    makeTestLead({ id: "d", stage: "qualified", owner_id: "me-id", next_follow_up_at: "2026-12-03T16:00:00.000Z" }),
  ];

  test("no filters returns everything", () => {
    expect(ids(filterLeads(leads, DEFAULT_LEAD_FILTERS, "me-id", NOW))).toEqual(["a", "b", "c", "d"]);
  });

  test("multi-select stage and the 'me' owner token", () => {
    expect(ids(filterLeads(leads, filters({ stages: ["new", "won"] }), "me-id", NOW))).toEqual(["a", "b"]);
    expect(ids(filterLeads(leads, filters({ owners: ["me"] }), "me-id", NOW))).toEqual(["a", "d"]);
  });

  test("source, service and created preset", () => {
    expect(ids(filterLeads(leads, filters({ sources: ["meta_ads"] }), null, NOW))).toEqual(["a"]);
    expect(ids(filterLeads(leads, filters({ services: ["seo"] }), null, NOW))).toEqual(["b"]);
    expect(ids(filterLeads(leads, filters({ created: "today" }), null, NOW))).toEqual(["a"]);
  });

  test("only leads with a star", () => {
    const starred = makeTestLead({ id: "e", stars: [{ lead_id: "e" }] });
    expect(ids(filterLeads([...leads, starred], filters({ starred: true }), null, NOW))).toEqual(["e"]);
  });

  test("follow-up buckets", () => {
    expect(ids(filterLeads(leads, filters({ followUp: "overdue" }), null, NOW))).toEqual(["c"]);
    expect(ids(filterLeads(leads, filters({ followUp: "today" }), null, NOW))).toEqual(["d"]);
    expect(ids(filterLeads(leads, filters({ followUp: "upcoming" }), null, NOW))).toEqual(["d"]);
    // Won lead "b" is closed, so it is not "no next step".
    expect(ids(filterLeads(leads, filters({ followUp: "none" }), null, NOW))).toEqual(["a"]);
  });

  test("search matches name", () => {
    expect(ids(filterLeads(leads, filters({ q: "ravi" }), null, NOW))).toEqual(["c"]);
  });
});
