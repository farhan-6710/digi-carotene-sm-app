import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { buildCalendarFile } from "../lib/emails/calendarFile";

const MEETING = {
  id: "33333333-3333-4333-8333-333333333333",
  title: "Discovery meeting",
  from_date: "2026-12-31",
  from_time: "11:00 AM",
  to_date: "2026-12-31",
  to_time: "11:30 AM",
  venue: "Online",
  meeting_link: "https://meet.google.com/abc",
  organisation_name: "Sunrise Media",
};
const linesOf = (change) => buildCalendarFile({ ...MEETING, ...change }).split("\r\n");
// The lines as a calendar reads them, with the long ones put together again
const unfold = (change) => buildCalendarFile({ ...MEETING, ...change }).replaceAll("\r\n ", "").split("\r\n");

beforeEach(() => vi.useFakeTimers({ now: new Date("2026-12-23T08:15:30Z"), toFake: ["Date"] }));
afterEach(() => vi.useRealTimers());

test("the whole file, with the meeting's own start and end in India as UTC", () => {
  expect(linesOf()).toEqual([
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sunrise Media//CRM//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:33333333-3333-4333-8333-333333333333@digicarotene.in",
    "DTSTAMP:20261223T081530Z",
    "DTSTART:20261231T053000Z",
    "DTEND:20261231T060000Z",
    "SUMMARY:Discovery meeting",
    "LOCATION:Online",
    "DESCRIPTION:Meeting link: https://meet.google.com/abc",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]);
});

test("a meeting over midnight ends on the next day, and an early one starts on the day before in UTC", () => {
  const lines = linesOf({ from_time: "11:30 PM", to_date: "2027-01-01", to_time: "12:30 AM" });
  expect(lines).toContain("DTSTART:20261231T180000Z");
  expect(lines).toContain("DTEND:20261231T190000Z");
  expect(linesOf({ from_time: "12:15 AM" })).toContain("DTSTART:20261230T184500Z");
});

test("an end that is not after the start is left out", () => {
  expect(linesOf({ to_time: "10:00 AM" }).join()).not.toContain("DTEND");
  expect(linesOf({ to_time: "11:00 AM" }).join()).not.toContain("DTEND");
});

test("commas, semicolons, backslashes and line breaks are escaped, so nothing that is typed can add a line", () => {
  const lines = linesOf({ title: "A, b; c\\d\r\nATTENDEE:x\ny" });
  expect(lines).toContain("SUMMARY:A\\, b\\; c\\\\d\\nATTENDEE:x\\ny");
  expect(linesOf({ organisation_name: "A; B\nEND:VEVENT" })).toContain("PRODID:-//A\\; B\\nEND:VEVENT//CRM//EN");
  expect(linesOf({ meeting_link: "https://a.co/\nEND:VEVENT" })).toHaveLength(15);
});

test("long lines are folded at 75 bytes and no letter is cut in half", () => {
  const title = "बैठक 🎉 ".repeat(30).trim();
  expect(linesOf({ title }).every((line) => Buffer.byteLength(line) <= 75)).toBe(true);
  expect(unfold({ title })).toContain(`SUMMARY:${title}`);
});

test("a meeting without a link has no description", () => {
  expect(linesOf({ meeting_link: null }).join()).not.toContain("DESCRIPTION");
});
