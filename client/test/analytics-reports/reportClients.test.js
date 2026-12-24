import { expect, test } from "vitest";

import { buildReportClients } from "@/utils/analytics-reports/client-report/reportClients";
import { findPeriodProblem } from "@/utils/analytics-reports/client-report/reportPeriod";

const account = (id, client_id, platform, more) => ({ id, client_id, platform, account_name: `account ${id}`, ...more });

test("clients with accounts come first, then accounts without a client, then clients without accounts", () => {
  const clients = [{ id: "1", client_name: "Verde", email: "a@x.co" }, { id: "2", client_name: "Asha", email: null }, { id: "3", client_name: "Lotus", email: null }];
  const list = buildReportClients(clients, [account("g", "1", "google_ads"), account("i", "1", "instagram"), account("l", "3", "facebook"), account("n", null, "instagram")]);
  expect(list.map((one) => one.name)).toEqual(["Lotus", "Verde", "account n", "Asha"]);
  expect(list[1]).toMatchObject({ email: "a@x.co", accounts: [{ id: "i" }, { id: "g" }] });
});

test("an account of a client that the person may not see is still there, with the name the account knows", () => {
  const list = buildReportClients([], [account("i", "9", "instagram"), account("m", "9", "meta_ads", { client_name: "Harbour" }), account("f", "8", "facebook")]);
  expect(list.map((one) => [one.id, one.name, one.accounts.length])).toEqual([["8", "account f", 1], ["9", "Harbour", 2]]);
});

test("a report covers at most 93 days", () => {
  expect(findPeriodProblem("2026-10-01", "2026-12-31")).toBe(null);
  expect(findPeriodProblem("2026-10-01", "2027-01-01")).toBe(null);
  expect(findPeriodProblem("2026-10-01", "2027-01-02")).toContain("at most 93 days");
});
