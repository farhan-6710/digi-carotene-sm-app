import { expect, test } from "vitest";

import { getReportFileName } from "@/utils/analytics-reports/client-report/reportPdfFile";

const november = { clientName: "Lotus Clinic", from: "2026-11-01", to: "2026-11-30" };
const nameFor = (organisation_name) => getReportFileName({ organisation: { organisation_name }, ...november });

test("the file name starts with the organisation, for Digi Carotene as before", () => {
  expect(nameFor("Digi Carotene")).toBe("digi-carotene-growth-report-lotus-clinic-2026-11-01-to-2026-11-30.pdf");
  expect(nameFor("Bright & Co.")).toBe("bright-co-growth-report-lotus-clinic-2026-11-01-to-2026-11-30.pdf");
});

test("a name without Latin letters is left out", () => {
  expect(nameFor("डिजिटल")).toBe("growth-report-lotus-clinic-2026-11-01-to-2026-11-30.pdf");
});
