import { expect, test } from "vitest";

import { buildLeadExportRows } from "@/utils/crm/leadExportUtils";
import { formatIstDateTime } from "@/utils/crm/leadListFormatUtils";
import { timelineClockLabel } from "@/utils/crm/leadTimelineDayUtils";

const DUE_AT = "2026-12-23T05:32:00.000Z";

test("a time on the screen never breaks before am or pm", () => {
  expect(formatIstDateTime(DUE_AT)).toBe("23 Dec, 11:02\u00a0am");
  expect(timelineClockLabel(DUE_AT)).toBe("11:02\u00a0am");
  expect(formatIstDateTime(null)).toBe("");
});

test("the exported file keeps a normal space in its times", () => {
  const lead = { id: "1", next_follow_up_at: DUE_AT, last_activity_at: null };
  const [, row] = buildLeadExportRows([lead], ["next_follow_up", "last_activity"], { stages: [] }, new Map(), false);
  expect(row).toEqual(["23 Dec, 11:02 am", ""]);
});
