import { expect, test } from "vitest";

import { buildClientNumbers } from "@/utils/clients/clientNumbers";

const now = new Date(2026, 11, 23, 12);
const client = { id: "client-1", is_active: true, lifecycle: "active", renewal_date: "2026-12-30" };
const posts = [
  { status: "posted", to_be_posted_date: "2026-12-02" },
  { status: "editing", to_be_posted_date: "2026-12-20" },
  { status: "scheduled", to_be_posted_date: "2026-12-28" },
  { status: "posted", to_be_posted_date: "2026-11-30" },
];
const plans = [
  { id: "later", shoot_date: "2027-01-05" },
  { id: "past", shoot_date: "2026-12-01" },
  { id: "next", shoot_date: "2026-12-26" },
  { id: "undated", shoot_date: null },
];
const numberOf = (numbers, label) => numbers.find((number) => number.label === label);

test("only the posts of this month count for the month", () => {
  const month = numberOf(buildClientNumbers(client, posts, plans, now), "Posted this month");
  expect(month).toMatchObject({ value: "1 of 3", hint: "2 still to go out" });
});

test("the late posts are red and open the list of late posts of this client", () => {
  const late = numberOf(buildClientNumbers(client, posts, plans, now), "Late posts");
  expect(late).toMatchObject({ value: 1, isBad: true });
  expect(late.href).toContain("show=late");
  expect(late.href).toContain("clients=client-1");
});

test("the next shoot is the first one from today on", () => {
  expect(numberOf(buildClientNumbers(client, posts, plans, now), "Next shoot").href).toContain("next");
});

test("a post without a day counts nowhere", () => {
  const numbers = buildClientNumbers(client, [{ status: "editing", to_be_posted_date: null }], [], now);
  expect(numberOf(numbers, "Posted this month")).toBeUndefined();
  expect(numberOf(numbers, "Late posts").value).toBe(0);
});

test("a client without posts, shoots and renewal has no numbers", () => {
  expect(buildClientNumbers({ ...client, renewal_date: null }, [], [], now)).toEqual([]);
});

test("posts that this person may not see are left out", () => {
  expect(buildClientNumbers({ ...client, renewal_date: null }, null, [], now)).toEqual([]);
});

test("posts that did not load are a dash, never 0", () => {
  const numbers = buildClientNumbers(client, undefined, [], now);
  expect(numberOf(numbers, "Posted this month").value).toBe("—");
  expect(numberOf(numbers, "Late posts").value).toBe("—");
});
