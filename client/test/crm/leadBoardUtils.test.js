import { describe, expect, test } from "vitest";

import { withMovedCards } from "@/utils/crm/leadBoardUtils";

import { makeTestLead } from "./leadTestFixtures";

const leads = [makeTestLead({ id: "a" }), makeTestLead({ id: "b" })];
const stages = (moves) => withMovedCards(leads, moves).map((lead) => lead.stage);

describe("cards that are moved but not saved yet", () => {
  test("a moved card shows in its new column, also after the leads loaded again", () => {
    expect(stages([{ leadId: "a", stage: "contacted", movedAt: "2026-12-22" }])).toEqual(["contacted", "new"]);
  });

  test("the last move of a card counts", () => {
    const moves = [
      { leadId: "a", stage: "contacted", movedAt: "2026-12-22" },
      { leadId: "a", stage: "meeting", movedAt: "2026-12-22" },
    ];
    expect(stages(moves)).toEqual(["meeting", "new"]);
  });

  test("a card goes back when its move is forgotten", () => {
    expect(stages([])).toEqual(["new", "new"]);
  });
});
