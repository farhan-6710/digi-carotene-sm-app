import { describe, expect, test } from "bun:test";

import { emptyAdForm, emptyOrganicForm } from "@/features/growth-and-analytics/constants/accounts/accountsData";
import {
  adSaveRefreshesCreds,
  canSaveAdAccount,
  canSaveOrganicAccount,
  organicSaveWillBackfill,
  toAdAccountForm,
  toOrganicAccountForm,
} from "@/features/growth-and-analytics/utils/accounts/accountFormUtils";

const META_FORM = { ...emptyAdForm, clientId: "c", accountName: "A", adAccountId: "act_1" };
const GOOGLE_FORM = { ...META_FORM, platform: "google_ads" as const, managerId: "m" };

describe("edit forms", () => {
  test("organic form keeps ids and clears the token", () => {
    const form = toOrganicAccountForm({
      id: "1",
      platform: "facebook",
      accountName: "Page",
      accountId: "p1",
      followers: 0,
      isActive: true,
      clientId: null,
      lastSyncedAt: null,
    });
    expect(form).toEqual({ platform: "facebook", accountName: "Page", accountId: "p1", accessToken: "", clientId: "", clientName: "" });
  });

  test("ad form clears every secret", () => {
    const form = toAdAccountForm({
      id: "1",
      clientId: "c",
      clientName: "Client",
      accountName: "A",
      adAccountId: "act_1",
      currencyCode: "USD",
      platform: "meta_ads",
      managerId: "",
      lastSyncedAt: null,
    });
    expect(form.accessToken).toBe("");
    expect(form.oauthRefreshToken).toBe("");
    expect(form.currencyCode).toBe("USD");
  });
});

describe("backfill checks", () => {
  test("instagram backfills on connect or with a new token", () => {
    expect(organicSaveWillBackfill(emptyOrganicForm, null)).toBe(true);
    expect(organicSaveWillBackfill(emptyOrganicForm, "id")).toBe(false);
    expect(organicSaveWillBackfill({ ...emptyOrganicForm, accessToken: " t " }, "id")).toBe(true);
    expect(organicSaveWillBackfill({ ...emptyOrganicForm, platform: "facebook" }, null)).toBe(false);
  });

  test("ad credentials refresh by platform", () => {
    expect(adSaveRefreshesCreds({ ...META_FORM, accessToken: "t" })).toBe(true);
    expect(adSaveRefreshesCreds({ ...GOOGLE_FORM, accessToken: "t" })).toBe(false);
    expect(adSaveRefreshesCreds({ ...GOOGLE_FORM, oauthRefreshToken: "r" })).toBe(true);
  });
});

describe("canSave", () => {
  test("organic needs client, name and id", () => {
    expect(canSaveOrganicAccount(emptyOrganicForm)).toBe(false);
    expect(canSaveOrganicAccount({ ...emptyOrganicForm, clientId: "c", accountName: "A", accountId: "1" })).toBe(true);
  });

  test("meta needs a token only on connect", () => {
    expect(canSaveAdAccount(META_FORM, false)).toBe(false);
    expect(canSaveAdAccount({ ...META_FORM, accessToken: "t" }, false)).toBe(true);
    expect(canSaveAdAccount(META_FORM, true)).toBe(true);
  });

  test("google needs a manager id and all four secrets on connect", () => {
    const secrets = { developerToken: "d", oauthClientId: "i", oauthClientSecret: "s", oauthRefreshToken: "r" };
    expect(canSaveAdAccount({ ...GOOGLE_FORM, ...secrets, oauthClientSecret: "" }, false)).toBe(false);
    expect(canSaveAdAccount({ ...GOOGLE_FORM, ...secrets }, false)).toBe(true);
    expect(canSaveAdAccount({ ...GOOGLE_FORM, managerId: "" }, true)).toBe(false);
    expect(canSaveAdAccount(GOOGLE_FORM, true)).toBe(true);
  });
});
