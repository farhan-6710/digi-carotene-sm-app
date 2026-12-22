import { describe, expect, test } from "vitest";

import { emptyAdForm, emptyOrganicForm } from "@/constants/growth/accounts/accountsData";
import {
  canSaveAdAccount,
  canSaveOrganicAccount,
  organicSaveWillBackfill,
  toAdAccountForm,
  toOrganicAccountForm,
} from "@/utils/growth/accounts/accountFormUtils";

const META_FORM = { ...emptyAdForm, client_id: "c", account_name: "A", ad_account_id: "act_1" };
const GOOGLE_FORM = { ...META_FORM, platform: "google_ads", manager_id: "m" };

describe("edit forms", () => {
  test("organic form keeps ids", () => {
    const form = toOrganicAccountForm({
      id: "1",
      platform: "facebook",
      account_name: "Page",
      account_id: "p1",
      followers: 0,
      is_active: true,
      client_id: null,
      last_synced_at: null,
    });
    expect(form).toEqual({ platform: "facebook", account_name: "Page", account_id: "p1", client_id: "" });
  });

  test("ad form keeps its fields", () => {
    const form = toAdAccountForm({
      id: "1",
      client_id: "c",
      client_name: "Client",
      account_name: "A",
      ad_account_id: "act_1",
      currency_code: "USD",
      platform: "meta_ads",
      manager_id: "",
      last_synced_at: null,
    });
    expect(form.currency_code).toBe("USD");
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
    expect(canSaveOrganicAccount({ ...emptyOrganicForm, client_id: "c", account_name: "A", account_id: "1" })).toBe(true);
  });

  test("meta needs client, name and id", () => {
    expect(canSaveAdAccount(emptyAdForm)).toBe(false);
    expect(canSaveAdAccount(META_FORM)).toBe(true);
  });

  test("google also needs a manager id", () => {
    expect(canSaveAdAccount({ ...GOOGLE_FORM, manager_id: "" })).toBe(false);
    expect(canSaveAdAccount(GOOGLE_FORM)).toBe(true);
  });
});
