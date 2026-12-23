import { describe, expect, test } from "vitest";

import { toClientData, toClientForm } from "@/utils/clients/clientFormUtils";

describe("the client form", () => {
  test("starts empty and active for a new client", () => {
    expect(toClientForm(null)).toMatchObject({ clientName: "", retainerMonthly: "", isActive: true, lifecycle: "active" });
  });

  test("sends empty account fields as null, never as 0 or an empty date", () => {
    const data = toClientData(toClientForm(null));
    expect(data).toMatchObject({ account_owner_id: null, retainer_monthly: null, contract_start: null, renewal_date: null });
  });

  test("a saved client that is not edited is sent back with the same values", () => {
    const client = {
      client_name: "Bloom",
      email: "hello@bloom.co",
      primary_contact_name: "Asha",
      mobile_number: "1",
      secondary_contact_name: "Ravi",
      secondary_mobile_number: "2",
      website_name: "bloom.co",
      is_active: false,
      account_owner_id: "6f1c1d5e-0000-4000-8000-0000000000a1",
      services: ["seo"],
      retainer_monthly: 0,
      contract_start: "2026-01-01",
      renewal_date: "2026-12-31",
      lifecycle: "paused",
    };
    expect(toClientData(toClientForm(client))).toEqual(client);
  });
});
