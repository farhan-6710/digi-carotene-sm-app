import { describe, expect, test } from "vitest";

import { campaignTypeLabel } from "@/utils/growth/campaigns/campaignTypeLabel";
import { formatCampaignObjective } from "@/utils/growth/shared/formatters";

describe("campaignTypeLabel", () => {
  test("Meta shows the formatted objective", () => {
    expect(campaignTypeLabel(false, "OUTCOME_LEADS")).toBe(formatCampaignObjective("OUTCOME_LEADS"));
  });

  test("Google maps the channel type to its label", () => {
    expect(campaignTypeLabel(true, "SEARCH")).toBe("Search");
  });
});
