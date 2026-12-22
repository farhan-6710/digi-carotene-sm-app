import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { CampaignTableKpiCells } from "@/components/growth/tables/CampaignTableKpiCells";

test("the campaign table shows money in the currency of the account", () => {
  const row = { primaryKpiCurrent: 12.5, benchmarkValue: 10, gap: -0.25, gapStatus: "below" };
  const html = renderToStaticMarkup(createElement(CampaignTableKpiCells, { row, currencyCode: "USD" }));
  expect(html).toContain("$12.50");
  expect(html).toContain("vs $10.00");
  expect(html).not.toContain("₹");
});
