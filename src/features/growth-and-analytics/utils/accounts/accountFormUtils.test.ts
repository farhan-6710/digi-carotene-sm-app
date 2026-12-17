import { describe, expect, test } from "bun:test";

import { emptyAdForm, emptyOrganicForm } from "@/features/growth-and-analytics/constants/accounts/accountsData";
import {
  canSaveAdAccount,
  canSaveOrganicAccount,
  organicSaveWillBackfill,
  toAdAccountForm,
  toOrganicAccountForm,
} from "@/features/growth-and-analytics/utils/accounts/accountFormUtils";

const META_FORM = { ...emptyAdForm, clientId: "c", accountName: "A", adAccountId: "act_1" };
const GOOGLE_FORM = { ...META_FORM, platform: "google_ads" as const, managerId: "m" };

describe("edit forms", () => {
  test("organic form keeps ids", () => {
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
    expect(form).toEqual({ platform: "facebook", accountName: "Page", accountId: "p1", clientId: "", clientName: "" });
  });

  test("ad form keeps its fields", () => {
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
    expect(form.currencyCode).toBe("USD");
  });
});

describe("backfill checks", () => {
  test("instagram backfills on connect only", () => {
    expect(organicSaveWillBackfill(emptyOrganicForm, null)).toBe(true);
    expect(organicSaveWillBackfill(emptyOrganicForm, "id")).toBe(false);
    expect(organicSaveWillBackfill({ ...emptyOrganicForm, platform: "facebook" }, null)).toBe(false);
  });
});

describe("canSave", () => {
  test("organic needs client, name and id", () => {
    expect(canSaveOrganicAccount(emptyOrganicForm)).toBe(false);
    expect(canSaveOrganicAccount({ ...emptyOrganicForm, clientId: "c", accountName: "A", accountId: "1" })).toBe(true);
  });

  test("meta needs client, name and id", () => {
    expect(canSaveAdAccount(emptyAdForm)).toBe(false);
    expect(canSaveAdAccount(META_FORM)).toBe(true);
  });

  test("google also needs a manager id", () => {
    expect(canSaveAdAccount({ ...GOOGLE_FORM, managerId: "" })).toBe(false);
    expect(canSaveAdAccount(GOOGLE_FORM)).toBe(true);
  });
});
