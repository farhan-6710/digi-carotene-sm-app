import { describe, expect, test } from "vitest";

import { buildNumberPictures, countWords, getLateParts, getLeadsPerDay } from "@/utils/dashboard/numberPictures";

const NOW = new Date(2026, 11, 23, 14, 0);
const ME = [{ team_member_id: "me" }];
const textOf = (parts) => parts.map(({ label, value }) => `${label} ${value}`).join(", ");
const sumOf = (parts) => parts.reduce((total, { value }) => total + value, 0);
const lateLead = (day, stage = "new") => ({ stage, next_follow_up_at: new Date(2026, 11, day, 10, 0).toISOString() });

describe("the pictures of the number cards", () => {
  test("count words with the most frequent first, and join the rest when there are more than four", () => {
    expect(textOf(countWords(["Editor", "Admin", "Editor"]))).toBe("Editor 2, Admin 1");
    expect(textOf(countWords(["A", "B", "C", "D"]))).toBe("A 1, B 1, C 1, D 1");
    expect(textOf(countWords(["A", "A", "B", "C", "D", "E", "E"]))).toBe("A 2, E 2, B 1, Other 2");
    expect(countWords([])).toEqual([]);
  });

  test("show the new leads of the 30 days until today while the period runs", () => {
    const leads = [NOW, NOW, new Date(2026, 10, 24, 1, 0), new Date(2026, 10, 23)].map((day) => ({ created_at: day.toISOString() }));
    const { caption, points } = getLeadsPerDay(leads, null, NOW);
    expect(caption).toBe("Per day, Nov 24 – Dec 23");
    expect(points).toHaveLength(30);
    expect([points[0], points.at(-1)]).toEqual([{ label: "Nov 24", value: 1 }, { label: "Dec 23", value: 2 }]);
  });

  test("end the line with the last day of a period that is over", () => {
    const range = { from: new Date(2026, 10, 1), to: new Date(2026, 10, 30, 23, 59) };
    expect(getLeadsPerDay([], range, NOW).caption).toBe("Per day, Nov 1 – Nov 30");
  });

  test("group late follow-ups by days, without closed leads, steps to come and leads without a step", () => {
    const leads = [lateLead(23), lateLead(20), lateLead(19), lateLead(16), lateLead(15), lateLead(1, "won"), lateLead(24), { stage: "new" }];
    expect(textOf(getLateParts(leads, NOW))).toBe("Up to 3 days 2, 4 to 7 days 2, Longer 1");
  });

  test("have parts that add up to what the cards count", () => {
    const task = (eta_date, more) => ({ status: "todo", priority: "high", eta_date, eta_time: "7:00 PM", assignees: ME, ...more });
    const review = { status: "in_review", reviewer_id: "me", assignees: [] };
    const pictures = buildNumberPictures(
      {
        teamMembers: [{ role: { name: "Admin" } }, { role: null }],
        clients: [{ is_active: true }, { is_active: false }, { is_active: true }],
        tasks: [task("2026-12-22"), task("2026-12-23"), task(null, { status: "blocked" }), task("2026-12-20", review), task("2026-12-23", review), task(null, review)],
        plans: [{ shoot_date: "2026-12-24", contents: [] }, { shoot_date: "2026-12-25", contents: [{ manager_approval: "pending" }] }],
      },
      "me", null, NOW,
    );
    expect(textOf(pictures.teamMembers.parts)).toBe("Admin 1, No role 1");
    expect(textOf(pictures.clients.parts)).toBe("Active 2, Inactive 1");
    expect(sumOf(pictures.openTasks.parts)).toBe(3);
    expect(textOf(pictures.dueToday.parts)).toBe("High 1, Medium 0, Low 0");
    expect(textOf(pictures.toReview.parts)).toBe("Late 1, Due today 1, Later 1");
    expect(textOf(pictures.shoots.parts)).toBe("Approved 1, Not approved yet 1");
  });

  test("are missing when the list did not load", () => {
    expect(Object.values(buildNumberPictures({}, "me", null, NOW)).every((picture) => picture === undefined)).toBe(true);
  });
});
