import { SITE_HOST } from "../brand";
import { toExactTime } from "../indiaTime";

const MAX_LINE_BYTES = 75;

// A moment as calendars write it, in UTC: "20261231T053000Z"
const toCalendarTime = (moment) => `${moment.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`;

// , ; \ and line breaks mean something in a calendar file, so they get a \ in front
const escapeText = (text) => text.replace(/[\\;,]/g, "\\$&").replace(/\r\n|\r|\n/g, "\\n");

// A long line goes on in the next one, which then starts with a space
function foldLine(line) {
  const parts = [""];
  for (const character of line) {
    if (Buffer.byteLength(parts.at(-1) + character) > MAX_LINE_BYTES) parts.push(" ");
    parts[parts.length - 1] += character;
  }
  return parts.join("\r\n");
}

// The calendar file of a meeting. PUBLISH means "here is an event, add it": Gmail and Outlook offer to save it.
// REQUEST would need an organizer, and the answers "Yes" and "No" would go to our sender address, which nobody reads
export function buildCalendarFile(meeting) {
  const { id, title, from_date, from_time, to_date, to_time, venue, meeting_link, organisation_name } = meeting;
  const start = toExactTime({ date: from_date, time: from_time });
  const end = toExactTime({ date: to_date, time: to_time });
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${escapeText(organisation_name)}//CRM//EN`,
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${id}@${SITE_HOST}`,
    `DTSTAMP:${toCalendarTime(new Date())}`,
    `DTSTART:${toCalendarTime(start)}`,
    end > start && `DTEND:${toCalendarTime(end)}`, // calendars refuse a file with an end before its start
    `SUMMARY:${escapeText(title)}`,
    `LOCATION:${escapeText(venue)}`,
    meeting_link && `DESCRIPTION:${escapeText(`Meeting link: ${meeting_link}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.filter(Boolean).map(foldLine).join("\r\n")}\r\n`;
}
