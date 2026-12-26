import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";

import { CampaignsTableRow } from "@/components/growth/tables/CampaignsTableRow";
import { TEAM_GROWTH_PORTAL } from "@/constants/growth/shared/growthPortals";
import { AuthContext } from "@/providers/authContext";
import { GrowthPortalContext } from "@/providers/growthPortalContext";

const CAMPAIGN = {
  id: "c1", name: "Summer", status: "Active", objective: "OUTCOME_LEADS", spend: 100, conversions: 8, ctr: 1.2,
  primaryKpiKey: "cost_per_result", primaryKpiCurrent: 12.5, benchmarkValue: 10, gap: -0.25, gapStatus: "below",
  learningMode: "tracking",
};

function show(values) {
  const row = createElement(CampaignsTableRow, { campaign: { ...CAMPAIGN, ...values }, currencyCode: "USD" });
  const portal = createElement(GrowthPortalContext.Provider, { value: TEAM_GROWTH_PORTAL }, row);
  return renderToStaticMarkup(createElement(AuthContext.Provider, { value: {} }, createElement(MemoryRouter, null, portal))).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
}

test("a campaign shows money in the currency of the account", () => {
  const text = show({});
  expect(text).toContain("$12.50 Cost per conversion");
  expect(text).toContain("A bit behind · 25% worse benchmark $10.00");
  expect(text).not.toContain("₹");
});

test("a main number that is not money keeps its own format", () => {
  expect(show({ primaryKpiKey: "roas", primaryKpiCurrent: 3.1, benchmarkValue: 2 })).toContain("3.10x");
});

test("without a benchmark it is compared with what is usual, and without results with nothing", () => {
  expect(show({ learningMode: "collecting" })).toContain("usual $10.00");
  const text = show({ primaryKpiCurrent: null, benchmarkValue: null, gap: null, gapStatus: null });
  expect(text).toContain("—");
  expect(text).toContain("Not enough data");
});
