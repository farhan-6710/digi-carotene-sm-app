import { describe, expect, test } from "vitest";

import { hasAdDeliveryMetrics, mapCampaignStatus, parseMetricDecimal, parseMetricInt, parseSpend } from "../growth/metaNumbers";
import {
  extractResultActionTypes,
  parseConversions,
  parseConversionsForTypes,
  parseInsightConversions,
} from "../growth/metaResults";
import { toAdDay, toAdsetDay, toCampaignDay } from "../growth/metaAdRows";

const DELIVERED = { date_start: "2026-03-01", spend: "12.5", impressions: "100", clicks: "3" };

describe("Meta value parsing", () => {
  test("statuses and numbers", () => {
    expect(mapCampaignStatus("ACTIVE")).toBe("Active");
    expect(mapCampaignStatus("PAUSED")).toBe("Paused");
    expect(mapCampaignStatus(undefined)).toBe("Completed");
    expect(parseMetricInt("2.6")).toBe(3);
    expect(parseMetricDecimal("1.234")).toBe(1.23);
    expect(parseSpend("12.456")).toBe(12.46);
  });

  test("delivery needs spend, impressions or clicks", () => {
    expect(hasAdDeliveryMetrics({})).toBe(false);
    expect(hasAdDeliveryMetrics({ clicks: "1" })).toBe(true);
  });
});

describe("Meta conversions", () => {
  test("counts each action group once, preferring the first type present", () => {
    const actions = [
      { action_type: "lead", value: "3" },
      { action_type: "onsite_conversion.lead_grouped", value: "4" },
      { action_type: "purchase", value: "1" },
      { action_type: "link_click", value: "50" },
    ];
    expect(parseConversions(actions)).toBe(5);
    expect(parseConversions(undefined)).toBe(0);
  });

  test("results win over actions, including nested values", () => {
    const actions = [{ action_type: "lead", value: "2" }];
    expect(parseInsightConversions({ results: [{ values: [{ value: "7" }] }], actions })).toBe(7);
    expect(parseInsightConversions({ results: [], actions })).toBe(2);
  });

  test("result action types come from action_type or the indicator", () => {
    const types = extractResultActionTypes([
      { results: [{ indicator: "actions:onsite_conversion.messaging_first_reply" }, { action_type: "lead" }] },
    ]);
    expect([...types]).toEqual(["onsite_conversion.messaging_first_reply", "lead"]);
    const actions = [{ action_type: "lead", value: "2" }];
    expect(parseConversionsForTypes([...actions, { action_type: "x", value: "9" }], types)).toBe(2);
    expect(parseConversionsForTypes(actions, new Set())).toBe(0);
  });
});

describe("rows of Meta Ads", () => {
  test("maps campaign id to status and objective with fallbacks", () => {
    const campaigns = [{ id: "c1", name: "Leads", status: "ACTIVE", objective: "LEADS" }, { id: "c2", name: "Other" }];
    expect(toCampaignDay({ ...DELIVERED, campaign_id: "c1" }, campaigns)).toMatchObject({ status: "Active", objective: "LEADS" });
    expect(toCampaignDay({ ...DELIVERED, campaign_id: "c2" }, campaigns)).toMatchObject({ status: "Completed", objective: null });
  });

  test("maps each level and drops rows without ids or delivery", () => {
    // Meta spend keeps 2 decimals, the same as Google
    expect(toCampaignDay({ ...DELIVERED, campaign_id: "c1", campaign_name: "Leads" }, [])).toMatchObject({
      campaign_id: "c1",
      campaign_name: "Leads",
      metric_date: "2026-03-01",
      spend: 12.5,
    });
    expect(toCampaignDay({ campaign_id: "c1", date_start: "2026-03-01" }, [])).toBeNull();
    expect(toAdsetDay({ ...DELIVERED, campaign_id: "c1", adset_id: "s1" })).toMatchObject({ adset_id: "s1", adset_name: "Unnamed ad set" });
    expect(toAdsetDay({ ...DELIVERED, campaign_id: "c1" })).toBeNull();
    expect(toAdDay({ ...DELIVERED, campaign_id: "c1", adset_id: "s1", ad_id: "a1" })).toMatchObject({ ad_id: "a1" });
  });
});
