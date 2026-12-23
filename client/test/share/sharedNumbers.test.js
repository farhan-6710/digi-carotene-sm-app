import { describe, expect, test } from "vitest";

import { buildSharedContentCards, buildSharedPostCards } from "@/utils/share/sharedNumbers";

const values = (cards) => Object.fromEntries(cards.map(({ id, value }) => [id, value]));
const approved = { manager_approval: "approved", shoot_incharge_approval: "approved", client_approval: "approved" };

describe("the numbers of a shared page", () => {
  test("count every post once", () => {
    const posts = ["posted", "scheduled", "editing", "sent_for_approval", "approved"].map((status) => ({ status }));
    expect(values(buildSharedPostCards(posts))).toEqual({ posted: 1, scheduled: 1, making: 3 });
  });

  test("count every content once, also a rejected one and one that is a post already", () => {
    const contents = [
      { ...approved },
      { ...approved, client_approval: "rejected" },
      { ...approved, manager_approval: "pending" },
      { ...approved, shoot_completed: true },
      { ...approved, shoot_completed: true, moved_to_post_id: "1" },
    ];
    expect(values(buildSharedContentCards(contents))).toEqual({ approval: 2, ready: 1, shot: 2 });
  });
});
