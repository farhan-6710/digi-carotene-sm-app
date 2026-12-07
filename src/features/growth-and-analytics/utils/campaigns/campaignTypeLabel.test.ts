import { describe, expect, test } from "bun:test";

import { campaignTypeLabel } from "@/features/growth-and-analytics/utils/campaigns/campaignTypeLabel";
import { formatCampaignObjective } from "@/features/growth-and-analytics/utils/shared/formatters";

describe("campaignTypeLabel", () => {
  test("Meta shows the formatted objective", () => {
    expect(campaignTypeLabel(false, "OUTCOME_LEADS")).toBe(formatCampaignObjective("OUTCOME_LEADS"));
  });

  test("Google maps the channel type to its label", () => {
    expect(campaignTypeLabel(true, "SEARCH")).toBe("Search");
  });
});
