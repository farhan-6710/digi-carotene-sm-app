import axios from "axios";
import { expect, test, vi } from "vitest";

import { emailReport } from "@/services/analytics-reports/reportEmailService";

vi.mock("axios", () => ({ default: vi.fn(async () => ({ data: { success: true } })) }));

test("a report goes out as a form with every address, the period, the number of accounts and the PDF", async () => {
  const pdf = new Blob(["%PDF-"], { type: "application/pdf" });
  await emailReport({ emails: ["a@x.co", "b@x.co"], pdf, from: "2026-03-01", to: "2026-03-31", accountCount: 2 });
  const { url, method, data } = axios.mock.calls[0][0];
  expect(url).toMatch(/\/results\/report-emails$/);
  expect(method.toUpperCase()).toBe("POST");
  expect(data.getAll("to")).toEqual(["a@x.co", "b@x.co"]);
  expect([data.get("from_date"), data.get("to_date"), data.get("account_count")]).toEqual(["2026-03-01", "2026-03-31", "2"]);
  expect(await data.get("pdf").text()).toBe("%PDF-");
});
