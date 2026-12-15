import { describe, expect, test } from "bun:test";

import { buildQuickAddInput, isQuickAddDuePast } from "@/features/tasks-management/utils/quickAddInput";
import { resolveMentions } from "@/features/tasks-management/utils/quickAddMentions";
import { parseQuickAdd } from "@/features/tasks-management/utils/quickAddParser";

// Monday 14 December 2026, 11:00 in India.
const now = new Date("2026-12-14T11:00:00+05:30");

type Expected = { title: string; due: string; time: string; mentions?: string[]; priority?: string; type?: string };

/** [phrase, what it should become] */
const PHRASES: [string, Expected][] = [
  ["Sorshe menu design @Sriram tomorrow 5pm !high #design", { title: "Sorshe menu design", due: "2026-12-15", time: "5:00 PM", mentions: ["Sriram"], priority: "high", type: "design" }],
  ["Write caption", { title: "Write caption", due: "2026-12-14", time: "7:00 PM" }],
  ["Call client today 3pm", { title: "Call client", due: "2026-12-14", time: "3:00 PM" }],
  ["Send report fri", { title: "Send report", due: "2026-12-18", time: "7:00 PM" }],
  ["Send report next fri", { title: "Send report", due: "2026-12-25", time: "7:00 PM" }],
  ["Review monday", { title: "Review", due: "2026-12-21", time: "7:00 PM" }],
  ["Review next monday", { title: "Review", due: "2026-12-21", time: "7:00 PM" }],
  ["Plan sun", { title: "Plan", due: "2026-12-20", time: "7:00 PM" }],
  ["Plan shoot in 3 days", { title: "Plan shoot", due: "2026-12-17", time: "7:00 PM" }],
  ["Plan shoot in 2 weeks", { title: "Plan shoot", due: "2026-12-28", time: "7:00 PM" }],
  ["Plan shoot in 1 week 9am", { title: "Plan shoot", due: "2026-12-21", time: "9:00 AM" }],
  ["Launch ads 20 dec", { title: "Launch ads", due: "2026-12-20", time: "7:00 PM" }],
  ["Launch ads dec 20", { title: "Launch ads", due: "2026-12-20", time: "7:00 PM" }],
  ["Launch ads 5th jan", { title: "Launch ads", due: "2027-01-05", time: "7:00 PM" }],
  ["Pay invoice 2026-12-30 !low", { title: "Pay invoice", due: "2026-12-30", time: "7:00 PM", priority: "low" }],
  ["Standup 10:30am", { title: "Standup", due: "2026-12-14", time: "10:30 AM" }],
  ["Standup at 17:45", { title: "Standup", due: "2026-12-14", time: "5:45 PM" }],
  ["Lunch at noon tomorrow", { title: "Lunch", due: "2026-12-15", time: "12:00 PM" }],
  ["Fix bug !urgent", { title: "Fix bug", due: "2026-12-14", time: "7:00 PM", priority: "high" }],
  ["Fix bug !med", { title: "Fix bug", due: "2026-12-14", time: "7:00 PM", priority: "medium" }],
  ["Fix bug !h !l", { title: "Fix bug", due: "2026-12-14", time: "7:00 PM", priority: "low" }],
  ["Edit reel #video fri 6pm", { title: "Edit reel", due: "2026-12-18", time: "6:00 PM", type: "video_edit" }],
  ["Post carousel #post tmrw", { title: "Post carousel", due: "2026-12-15", time: "7:00 PM", type: "posting" }],
  ["Prep deck @Asha @Ravi", { title: "Prep deck", due: "2026-12-14", time: "7:00 PM", mentions: ["Asha", "Ravi"] }],
  ["Prep deck @me", { title: "Prep deck", due: "2026-12-14", time: "7:00 PM", mentions: ["me"] }],
  ["Prep deck by friday", { title: "Prep deck", due: "2026-12-18", time: "7:00 PM" }],
  ["Finish report due tomorrow", { title: "Finish report", due: "2026-12-15", time: "7:00 PM" }],
  ["Meet @Sai wed 2pm !high #meeting", { title: "Meet", due: "2026-12-16", time: "2:00 PM", mentions: ["Sai"], priority: "high", type: "meeting" }],
  ["Monthly report", { title: "Monthly report", due: "2026-12-14", time: "7:00 PM" }],
  ["Call John about 3 designs", { title: "Call John about 3 designs", due: "2026-12-14", time: "7:00 PM" }],
];

describe("parseQuickAdd phrases", () => {
  test.each(PHRASES)("%s", (phrase, expected) => {
    const result = parseQuickAdd(phrase, now);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.title).toBe(expected.title);
    expect(result.value.due.date).toBe(expected.due);
    expect(result.value.due.time).toBe(expected.time);
    expect(result.value.mentions).toEqual(expected.mentions ?? []);
    expect(result.value.priority).toBe((expected.priority as never) ?? null);
    expect(result.value.type).toBe((expected.type as never) ?? null);
  });

  test("marks a phrase with no date as using the default", () => {
    const result = parseQuickAdd("Write caption", now);
    expect(result.ok && result.value.due.isDefault).toBe(true);
    const dated = parseQuickAdd("Write caption fri", now);
    expect(dated.ok && dated.value.due.isDefault).toBe(false);
  });
});

describe("parseQuickAdd errors", () => {
  test.each([
    ["Ship it !nope", 'Unknown word "!nope".'],
    ["Ship it #nope", 'Unknown word "#nope".'],
    ["   ", "Add a title."],
    ["@Asha !high", "Add a title."],
    ["Check 31 feb", "That date does not exist."],
  ])("%s", (phrase, message) => {
    expect(parseQuickAdd(phrase, now)).toEqual({ ok: false, error: message });
  });
});

describe("resolveMentions", () => {
  const members = [
    { id: "1", member_name: "Sriram Kumar" },
    { id: "2", member_name: "Asha Rao" },
    { id: "3", member_name: "Ashok Nair" },
  ];

  test("matches a word of the name and the signed-in person", () => {
    expect(resolveMentions(["sri", "me"], members, "9")).toEqual({ ids: ["1", "9"], problems: [] });
  });

  test("reports unknown and ambiguous names", () => {
    const result = resolveMentions(["zed", "as"], members, null);
    expect(result.ids).toEqual([]);
    expect(result.problems).toEqual(["No one is called @zed.", "Several people match @as."]);
  });
});

describe("buildQuickAddInput", () => {
  const parsed = (phrase: string) => {
    const result = parseQuickAdd(phrase, now);
    if (!result.ok) throw new Error(result.error);
    return result.value;
  };

  test("needs a project", () => {
    expect(buildQuickAddInput(parsed("Write caption"), [], "", "me-1")).toEqual({ ok: false, error: "Select a project." });
  });

  test("assigns the signed-in person when nobody is named", () => {
    const result = buildQuickAddInput(parsed("Write caption !high #copy"), [], "sm:p1", "me-1");
    expect(result.ok && result.value).toMatchObject({
      smProjectId: "p1",
      title: "Write caption",
      assigneeTeamMemberIds: ["me-1"],
      priority: "high",
      type: "copy",
      etaDate: "2026-12-14",
    });
  });

  test("uses the named people and medium priority by default", () => {
    const result = buildQuickAddInput(parsed("Write caption"), ["a", "b"], "dev:p2", null);
    expect(result.ok && result.value).toMatchObject({ devProjectId: "p2", assigneeTeamMemberIds: ["a", "b"], priority: "medium" });
  });

  test("asks for someone when nobody can be assigned", () => {
    expect(buildQuickAddInput(parsed("Write caption"), [], "sm:p1", null)).toEqual({ ok: false, error: "Name someone with @." });
  });

  test("warns only when the time has passed", () => {
    expect(isQuickAddDuePast(parsed("Call 9am"), now)).toBe(true);
    expect(isQuickAddDuePast(parsed("Call tomorrow"), now)).toBe(false);
  });
});
