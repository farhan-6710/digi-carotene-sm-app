import { describe, expect, test } from "bun:test";

import { buildCampaignLookups, mapAdChunkInsights } from "@/services/growth/metaAdChunkMappers";

const DELIVERED = { date_start: "2026-03-01", spend: "12.5", impressions: "100", clicks: "3" };

describe("buildCampaignLookups", () => {
  test("maps campaign id to status and objective with fallbacks", () => {
    const { statusByCampaignId, objectiveByCampaignId } = buildCampaignLookups([
      { id: "c1", name: "Leads", status: "ACTIVE", objective: "LEADS" },
      { id: "c2", name: "Other" },
    ]);
    expect(statusByCampaignId.get("c2")).toBe("");
    expect(objectiveByCampaignId.get("c1")).toBe("LEADS");
    expect(objectiveByCampaignId.get("c2")).toBeNull();
  });
});

describe("mapAdChunkInsights", () => {
  test("maps each level and drops rows without ids or delivery", () => {
    const { statusByCampaignId, objectiveByCampaignId } = buildCampaignLookups([
      { id: "c1", name: "Leads", status: "ACTIVE", objective: "LEADS" },
    ]);
    const result = mapAdChunkInsights(
      {
        campaignInsights: [
          { ...DELIVERED, campaign_id: "c1", campaign_name: "Leads" },
          { campaign_id: "c1", date_start: "2026-03-01" },
        ],
        adsetInsights: [
          { ...DELIVERED, campaign_id: "c1", adset_id: "s1" },
          { ...DELIVERED, campaign_id: "c1" },
        ],
        adInsights: [{ ...DELIVERED, campaign_id: "c1", adset_id: "s1", ad_id: "a1" }],
      },
      statusByCampaignId,
      objectiveByCampaignId,
    );
    expect(result.campaignRows).toHaveLength(1);
    // Meta spend is rounded to whole units (parseSpend); Google keeps 2 decimals.
    expect(result.campaignRows[0]).toMatchObject({ campaignId: "c1", objective: "LEADS", spend: 13 });
    expect(result.adsetRows.map((row) => [row.adsetId, row.adsetName])).toEqual([["s1", "Unnamed ad set"]]);
    expect(result.adRows.map((row) => row.adId)).toEqual(["a1"]);
  });
});
