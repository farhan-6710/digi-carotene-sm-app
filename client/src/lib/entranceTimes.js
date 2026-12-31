// When each part comes in, so that they follow each other: the links of the sidebar, and at the same time the lines of
// the title and then the cards. The same times as in DayFlow

// Between two parts of the same kind, in ms
const NEXT_MS = { sidebar: 35, heading: 70, card: 70 };
// From the title to the first card, and between cards that stand in different boxes
const NEXT_GROUP_MS = 85;
// Nothing waits longer than this, also on a page with many cards
const LONGEST_WAIT_MS = 700;

// The last part that came in: { kind, box, start }. The sidebar, the header and the page do not wait for each other
const last = { sidebar: null, header: null, page: null };

// How long a part waits before it comes in, in seconds. box: the element around it
export function getEntranceDelay(kind, box) {
  const now = performance.now();
  const lane = kind in last ? kind : "page";
  const before = last[lane];
  const isSameGroup = before?.kind === kind && (kind !== "card" || before.box === box);

  const wait = isSameGroup ? NEXT_MS[kind] : NEXT_GROUP_MS;
  const earliest = before ? before.start + wait : now;
  const start = Math.min(Math.max(now, earliest), now + LONGEST_WAIT_MS);

  last[lane] = { kind, box, start };
  return (start - now) / 1000;
}
