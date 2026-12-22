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

test("a primary KPI that is not money keeps its own format", () => {
  const show = (row) => renderToStaticMarkup(createElement(CampaignTableKpiCells, { row, currencyCode: "USD" }));
  const roas = show({ primaryKpiKey: "roas", primaryKpiCurrent: 3.1, benchmarkValue: 2 });
  expect(roas).toContain("3.10x");
  expect(roas).toContain("vs 2.00x");
  expect(roas).not.toContain("$");
  expect(show({ primaryKpiKey: "ctr", primaryKpiCurrent: 0.0125, benchmarkValue: null })).toMatch(/1\.2\d?%|1\.3%/);
  expect(show({ primaryKpiKey: "cost_per_result", primaryKpiCurrent: 12.5 })).toContain("$12.50");
});
