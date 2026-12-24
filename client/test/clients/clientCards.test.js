import { expect, test } from "vitest";

import { buildClientCards } from "@/utils/clients/clientCards";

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
const cardOf = (cards, id) => cards.find((card) => card.id === id);

test("only the posts of this month count for the month", () => {
  expect(cardOf(buildClientCards(client, posts, plans, now), "month").value).toBe("1 of 3");
});

test("the late posts open the list of late posts of this client", () => {
  const card = cardOf(buildClientCards(client, posts, plans, now), "late");
  expect(card.value).toBe(1);
  expect(card.href).toContain("show=late");
  expect(card.href).toContain("clients=client-1");
});

test("the next shoot is the first one from today on", () => {
  expect(cardOf(buildClientCards(client, posts, plans, now), "shoot").href).toContain("next");
});

test("a post without a day counts nowhere", () => {
  const cards = buildClientCards(client, [{ status: "editing", to_be_posted_date: null }], [], now);
  expect(cardOf(cards, "month").value).toBe("0 of 0");
  expect(cardOf(cards, "late").value).toBe(0);
});

test("without posts their numbers are a dash, never 0", () => {
  const cards = buildClientCards(client, undefined, [], now);
  expect(cardOf(cards, "month").value).toBe("—");
  expect(cardOf(cards, "late").value).toBe("—");
});
