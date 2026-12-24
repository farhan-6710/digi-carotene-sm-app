import { expect, test } from "vitest";

import { countUnread, filterByTab, getSentText, getTargetName, groupByDay } from "@/utils/notifications/notificationUtils";

const NOW = new Date(2026, 11, 24, 10, 0);
const at = (id, type, day, hour, read_at = null) => ({ id, type, read_at, created_at: new Date(2026, 11, day, hour).toISOString() });
const ROWS = [at("a", "mention", 24, 9), at("b", "task_assigned", 23, 23), at("c", "lead_assigned", 20, 9, "2026-12-20T10:00:00Z")];
const idsOf = (rows) => rows.map((row) => row.id);

test("notifications stand under Today, Yesterday and Earlier, by the calendar day", () => {
  expect(groupByDay(ROWS, NOW).map(({ label, rows }) => [label, idsOf(rows)])).toEqual([
    ["Today", ["a"]], ["Yesterday", ["b"]], ["Earlier", ["c"]],
  ]);
  expect(groupByDay([ROWS[2]], NOW).map((group) => group.label)).toEqual(["Earlier"]);
});

test("each tab shows its own kinds, and All shows every one", () => {
  expect(idsOf(filterByTab(ROWS, "all"))).toEqual(["a", "b", "c"]);
  expect(idsOf(filterByTab(ROWS, "mentions"))).toEqual(["a"]);
  expect(countUnread(ROWS)).toBe(2);
});

test("many leads at once are one notification with their number", () => {
  expect(getTargetName({ target: { type: "leads" }, count: 12 })).toBe("12 leads");
  expect(getTargetName({ target: { type: "task", key: "DC-12", label: "Reel" }, count: 1 })).toBe("Reel");
});

test("the time is relative, and after a week the day", () => {
  expect(getSentText(new Date(2026, 11, 24, 9, 55).toISOString(), NOW)).toBe("5 minutes ago");
  expect(getSentText(new Date(2026, 11, 10).toISOString(), NOW)).toBe("Dec 10");
});
