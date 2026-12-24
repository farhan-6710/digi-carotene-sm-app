import { describe, expect, test } from "vitest";

import { getClientStatus, getMissingFacts, getPortalAccess, getRenewal } from "@/utils/clients/clientAccountUtils";

const today = new Date(2026, 11, 23, 18);
const client = { is_active: true, lifecycle: "active", renewal_date: "2027-01-22", email: "hello@bloom.co" };

describe("how close a renewal is", () => {
  test("30 days ahead is soon, 31 days is not", () => {
    expect(getRenewal(client, today)).toEqual({ text: "In 30 days", isLate: false, isSoon: true });
    expect(getRenewal({ ...client, renewal_date: "2027-01-23" }, today)).toMatchObject({ isSoon: false });
  });

  test("the day itself is not late, the day after it is", () => {
    expect(getRenewal({ ...client, renewal_date: "2026-12-23" }, today)).toMatchObject({ text: "Today", isLate: false });
    expect(getRenewal({ ...client, renewal_date: "2026-12-22" }, today)).toMatchObject({ text: "1 day late", isLate: true });
  });

  test("a client who has left, or has no date, has no renewal", () => {
    expect(getRenewal({ ...client, is_active: false }, today)).toBeNull();
    expect(getRenewal({ ...client, lifecycle: "churned" }, today)).toBeNull();
    expect(getRenewal({ ...client, renewal_date: null }, today)).toBeNull();
  });
});

test("an inactive client is Inactive, whatever the lifecycle says", () => {
  expect(getClientStatus({ ...client, is_active: false })).toEqual({ label: "Inactive", isOn: false });
  expect(getClientStatus({ ...client, lifecycle: "at_risk" })).toEqual({ label: "At risk", isOn: true });
});

test("only an active client with an email can sign in to the portal", () => {
  expect(getPortalAccess(client).label).toBe("Can sign in");
  expect(getPortalAccess({ ...client, email: null }).label).toBe("No email");
  expect(getPortalAccess({ ...client, is_active: false }).label).toBe("Closed");
});

test("only the account facts that are empty are missing", () => {
  const filled = {
    services: ["seo"],
    account_owner_id: "m1",
    retainer_monthly: 0,
    contract_start: "2026-01-01",
    renewal_date: "2027-01-01",
    primary_contact_name: "Asha",
  };
  expect(getMissingFacts(filled)).toEqual([]);
  expect(getMissingFacts({ ...filled, services: [], renewal_date: null })).toEqual(["services", "renewal date"]);
});
