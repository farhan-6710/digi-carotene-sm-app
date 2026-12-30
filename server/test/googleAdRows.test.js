import { describe, expect, test } from "vitest";

import { nested, toAd, toAdDay, toAdset, toAdsetDay, toCampaignDay } from "../results/googleAdRows";

const TO_DATE = "2026-03-31";

describe("nested", () => {
  test("reads camelCase or snake_case keys and ignores non-objects", () => {
    expect(nested({ adGroup: { id: 1 } }, "adGroup", "ad_group")).toEqual({ id: 1 });
    expect(nested({ ad_group: { id: 2 } }, "adGroup", "ad_group")).toEqual({ id: 2 });
    expect(nested({ adGroup: "x" }, "adGroup", "ad_group")).toEqual({});
  });
});

describe("ad groups and ads", () => {
  test("map ad groups and skip rows without ids", () => {
    const group = toAdset({ campaign: { id: "1" }, adGroup: { id: "10", name: " Group ", status: "ENABLED" } });
    expect(group).toMatchObject({ campaign_id: "1", adset_id: "10", adset_name: "Group", status: "Active" });
    expect(toAdset({ campaign: { id: "1" }, adGroup: { name: "No id" } })).toBeNull();
  });

  test("map ads with a default name", () => {
    const row = { campaign: { id: "1" }, ad_group: { id: "10" }, ad_group_ad: { status: "PAUSED", ad: { id: "100", name: "" } } };
    expect(toAd(row)).toEqual({
      campaign_id: "1",
      adset_id: "10",
      ad_id: "100",
      ad_name: "Unnamed ad",
      status: "Paused",
      thumbnail_url: null,
      primary_text: null,
      headline: null,
    });
  });
});

describe("days of a campaign", () => {
  test("converts micros, rounds conversions and uses impressions as reach", () => {
    const row = {
      campaign: { id: "1", name: "Search", status: "ENABLED", advertisingChannelType: "SEARCH" },
      segments: { date: "2026-03-01" },
      metrics: { impressions: "200", clicks: "4", costMicros: "1500000", conversions: 2.6, conversionsValue: 10.555 },
    };
    expect(toCampaignDay(row, TO_DATE)).toEqual({
      campaign_id: "1",
      campaign_name: "Search",
      status: "Active",
      objective: "SEARCH",
      metric_date: "2026-03-01",
      spend: 1.5,
      impressions: 200,
      reach: 200,
      clicks: 4,
      cpm: 7.5,
      frequency: 0,
      conversions: 3,
      conversion_value: 10.56,
    });
  });

  test("skips rows with no delivery and falls back to toDate", () => {
    expect(toCampaignDay({ campaign: { id: "1" }, metrics: { impressions: 0 } }, TO_DATE)).toBeNull();
    expect(toCampaignDay({ campaign: { id: "2" }, metrics: { clicks: 1 } }, TO_DATE)).toMatchObject({
      campaign_id: "2",
      metric_date: TO_DATE,
      campaign_name: "Unnamed campaign",
    });
  });
});

describe("days of ad groups and ads", () => {
  const metrics = { impressions: 10, cost_micros: 2000000, average_cpm: 3000000 };

  test("map ad group rows", () => {
    const row = { campaign: { id: "1" }, ad_group: { id: "10", name: "G" }, segments: {}, metrics };
    expect(toAdsetDay(row, TO_DATE)).toMatchObject({ adset_id: "10", metric_date: TO_DATE, spend: 2, cpm: 3, conversions: 0 });
  });

  test("map ad rows and skip rows missing the ad id", () => {
    const row = { campaign: { id: "1" }, adGroup: { id: "10" }, adGroupAd: { ad: { id: "100" } }, metrics };
    expect(toAdDay(row, TO_DATE)).toMatchObject({ ad_id: "100", ad_name: "Unnamed ad", impressions: 10 });
    expect(toAdDay({ ...row, adGroupAd: {} }, TO_DATE)).toBeNull();
  });
});
