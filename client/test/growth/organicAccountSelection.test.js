import { describe, expect, test } from "vitest";

import { findAccountOnPlatform, resolveOrganicAccount } from "@/utils/growth/accounts/organicAccountSelection";

const account = (id) => ({
  id,
  platform: "instagram",
  account_name: id,
  account_id: id,
  followers: 0,
  is_active: true,
  client_id: null,
  last_synced_at: null,
});

const ACCOUNTS = [account("a"), account("b")];

describe("resolveOrganicAccount", () => {
  test("uses the URL id when it matches an account", () => {
    expect(resolveOrganicAccount(ACCOUNTS, "b")?.id).toBe("b");
  });

  test("falls back to the first account (no storage in tests)", () => {
    expect(resolveOrganicAccount(ACCOUNTS, "missing")?.id).toBe("a");
    expect(resolveOrganicAccount(ACCOUNTS, "")?.id).toBe("a");
  });

  test("returns undefined with no accounts", () => {
    expect(resolveOrganicAccount([], "a")).toBeUndefined();
  });
});

describe("another platform", () => {
  const instagram = { ...account("ig"), client_id: "bloom" };
  const other = { ...account("fb-1"), platform: "facebook", client_id: "north" };
  const same = { ...account("fb-2"), platform: "facebook", client_id: "bloom" };

  test("opens the account of the same client", () => {
    expect(findAccountOnPlatform([instagram, other, same], instagram, "facebook").id).toBe("fb-2");
  });

  test("opens the first account there when the client has none, or the account has no client", () => {
    expect(findAccountOnPlatform([instagram, other], instagram, "facebook").id).toBe("fb-1");
    const noClient = { ...other, client_id: null };
    expect(findAccountOnPlatform([noClient, same], { ...instagram, client_id: null }, "facebook").id).toBe("fb-1");
  });

  test("gives nothing when no account is there", () => {
    expect(findAccountOnPlatform([instagram], instagram, "facebook")).toBeUndefined();
  });
});
