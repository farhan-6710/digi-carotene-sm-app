import { describe, expect, test } from "vitest";

import { filterAccountRows, getAccountProblem, isAccountInList, toAccountRows } from "@/utils/results/accounts/accountRows";

const daysAgo = (count) => new Date(Date.now() - count * 24 * 60 * 60 * 1000).toISOString();
const instagram = { id: "1", platform: "instagram", account_name: "Bloom", account_id: "178", client_id: "bloom", last_synced_at: daysAgo(1) };
const googleAds = { id: "1", platform: "google_ads", account_name: "Ads", ad_account_id: "123-456", client_id: "acme", client_name: "Acme", last_synced_at: daysAgo(1) };

describe("the problem of an account", () => {
  test("an account with a client and new numbers has none", () => {
    expect(getAccountProblem(instagram)).toBeNull();
  });

  test("missing numbers come first, then a missing client, then old numbers", () => {
    expect(getAccountProblem({ ...instagram, last_synced_at: null, client_id: null })).toBe("no-numbers");
    expect(getAccountProblem({ ...instagram, last_synced_at: daysAgo(30), client_id: null })).toBe("no-client");
    expect(getAccountProblem({ ...instagram, last_synced_at: daysAgo(8) })).toBe("old-numbers");
  });

  test("a Facebook Page has no missing or old numbers, because they are never stored", () => {
    expect(getAccountProblem({ ...instagram, platform: "facebook", last_synced_at: null })).toBeNull();
  });
});

describe("the list of accounts", () => {
  const noClient = { ...instagram, id: "2", client_id: null };
  const rows = toAccountRows({ social: [instagram, noClient], ads: [googleAds], clientNames: new Map([["bloom", "Bloom Skincare"]]) });

  test("is in the order of the clients, those without a client first", () => {
    expect(rows.map((row) => row.clientName)).toEqual([null, "Acme", "Bloom Skincare"]);
    expect(rows.map((row) => row.id)).toEqual(["social-2", "ads-1", "social-1"]);
  });

  test("says so when the person may not see the name of the client", () => {
    const [row] = toAccountRows({ social: [instagram], ads: [], clientNames: new Map() });
    expect(row.clientName).toBe("Name not visible to you");
  });

  test("a card above it shows one kind, or the accounts with a problem", () => {
    expect(filterAccountRows(rows, "ads").map((row) => row.id)).toEqual(["ads-1"]);
    expect(filterAccountRows(rows, "problems").map((row) => row.id)).toEqual(["social-2"]);
    expect(filterAccountRows(rows, "all")).toHaveLength(3);
  });

  test("an id is found although it is written a little differently", () => {
    expect(isAccountInList([googleAds], "123456")).toBe(true);
    expect(isAccountInList([{ ad_account_id: "act_99" }], "99")).toBe(true);
    expect(isAccountInList([instagram], "999")).toBe(false);
  });
});
