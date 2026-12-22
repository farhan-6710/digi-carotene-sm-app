import { describe, expect, test } from "vitest";

import { resolveOrganicAccount } from "@/features/growth-and-analytics/utils/accounts/organicAccountSelection";

const account = (id) => ({
  id,
  platform: "instagram",
  accountName: id,
  accountId: id,
  followers: 0,
  isActive: true,
  clientId: null,
  lastSyncedAt: null,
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
