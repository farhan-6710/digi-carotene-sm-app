import { describe, expect, test } from "bun:test";

import { mapGoogleAdGroupMetricRows, mapGoogleAdMetricRows } from "@/services/growth/googleAdsAdMetricMappers";
import { mapGoogleCampaignMetricRows } from "@/services/growth/googleAdsCampaignMetricMappers";
import {
  mapGoogleAdGroupMasters,
  mapGoogleAdMasters,
  nested,
} from "@/services/growth/googleAdsMasterMappers";

const TO_DATE = "2026-03-31";

describe("nested", () => {
  test("reads camelCase or snake_case keys and ignores non-objects", () => {
    expect(nested({ adGroup: { id: 1 } }, "adGroup", "ad_group")).toEqual({ id: 1 });
    expect(nested({ ad_group: { id: 2 } }, "adGroup", "ad_group")).toEqual({ id: 2 });
    expect(nested({ adGroup: "x" }, "adGroup", "ad_group")).toEqual({});
  });
});

describe("master mappers", () => {
  test("map ad groups and skip rows without ids", () => {
    const rows = [
      { campaign: { id: "1" }, adGroup: { id: "10", name: " Group ", status: "ENABLED" } },
      { campaign: { id: "1" }, adGroup: { name: "No id" } },
    ];
    const [group, ...rest] = mapGoogleAdGroupMasters(rows);
    expect(rest).toHaveLength(0);
    expect(group).toMatchObject({ campaignId: "1", adsetId: "10", adsetName: "Group", status: "Active" });
  });

  test("map ads with a default name", () => {
    const rows = [
      {
        campaign: { id: "1" },
        ad_group: { id: "10" },
        ad_group_ad: { status: "PAUSED", ad: { id: "100", name: "" } },
      },
    ];
    expect(mapGoogleAdMasters(rows)).toEqual([
      {
        campaignId: "1",
        adsetId: "10",
        adId: "100",
        adName: "Unnamed ad",
        status: "Paused",
        thumbnailUrl: null,
        primaryText: null,
        headline: null,
      },
    ]);
  });
});

describe("mapGoogleCampaignMetricRows", () => {
  test("converts micros, rounds conversions and uses impressions as reach", () => {
    const rows = [
      {
        campaign: { id: "1", name: "Search", status: "ENABLED", advertisingChannelType: "SEARCH" },
        segments: { date: "2026-03-01" },
        metrics: { impressions: "200", clicks: "4", costMicros: "1500000", conversions: 2.6, conversionsValue: 10.555 },
      },
    ];
    expect(mapGoogleCampaignMetricRows(rows, TO_DATE)).toEqual([
      {
        campaignId: "1",
        campaignName: "Search",
        status: "Active",
        objective: "SEARCH",
        metricDate: "2026-03-01",
        spend: 1.5,
        impressions: 200,
        reach: 200,
        clicks: 4,
        cpm: 7.5,
        frequency: 0,
        conversions: 3,
        conversionValue: 10.56,
      },
    ]);
  });

  test("skips rows with no delivery and falls back to toDate", () => {
    const rows = [
      { campaign: { id: "1" }, metrics: { impressions: 0 } },
      { campaign: { id: "2" }, metrics: { clicks: 1 } },
    ];
    const result = mapGoogleCampaignMetricRows(rows, TO_DATE);
    expect(result.map((row) => [row.campaignId, row.metricDate, row.campaignName])).toEqual([
      ["2", TO_DATE, "Unnamed campaign"],
    ]);
  });
});

describe("ad group and ad metric mappers", () => {
  const metrics = { impressions: 10, cost_micros: 2000000, average_cpm: 3000000 };

  test("map ad group rows", () => {
    const rows = [{ campaign: { id: "1" }, ad_group: { id: "10", name: "G" }, segments: {}, metrics }];
    expect(mapGoogleAdGroupMetricRows(rows, TO_DATE)[0]).toMatchObject({
      adsetId: "10",
      metricDate: TO_DATE,
      spend: 2,
      cpm: 3,
      conversions: 0,
    });
  });

  test("map ad rows and skip rows missing the ad id", () => {
    const rows = [
      { campaign: { id: "1" }, adGroup: { id: "10" }, adGroupAd: { ad: { id: "100" } }, metrics },
      { campaign: { id: "1" }, adGroup: { id: "10" }, adGroupAd: {}, metrics },
    ];
    const result = mapGoogleAdMetricRows(rows, TO_DATE);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ adId: "100", adName: "Unnamed ad", impressions: 10 });
  });
});
