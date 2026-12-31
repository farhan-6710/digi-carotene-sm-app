import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { LeadTimelineChanges } from "@/components/leads/LeadTimelineChanges";
import { LeadTimelineItem } from "@/components/leads/LeadTimelineItem";

const NOTE = { id: "n1", kind: "note", title: "Note", detail: "Call after lunch", at: "2026-12-09T10:00:00Z" };
const CHANGE = { id: "c1", kind: "stage", title: "New → Contacted", at: "2026-12-09T10:00:00Z" };

function show(component, props) {
  const element = createElement(component, props);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, element));
}

test("an entry shows its text and its author, and only the buttons that are allowed", () => {
  const html = show(LeadTimelineItem, { entry: NOTE, authorName: "Asha", canEditNote: true });
  expect(html).toContain("Call after lunch");
  expect(html).toContain("Asha");
  expect(html).toContain('aria-label="Edit note"');
  expect(html).not.toContain('aria-label="Delete entry"');
  expect(html).not.toContain("Done");
});

test("a planned entry without a text can be done and deleted", () => {
  const entry = { ...NOTE, kind: "meeting", detail: null, isOpen: true };
  const html = show(LeadTimelineItem, { entry, authorName: null, canClose: true, canDelete: true });
  expect(html).toContain("Open");
  expect(html).toContain("Done");
  expect(html).toContain('aria-label="Delete entry"');
  expect(html).not.toContain("whitespace-pre-wrap");
});

test.each([
  [1, null],
  [2, "Show 1 earlier change<"],
  [3, "Show 2 earlier changes<"],
])("of %i changes in a row only the latest one shows", (count, buttonText) => {
  const entries = Array.from({ length: count }, (_, index) => ({ ...CHANGE, id: `c${index}` }));
  const html = show(LeadTimelineChanges, { entries, memberName: () => "Asha" });
  expect(html.match(/New → Contacted/g)).toHaveLength(1);
  if (buttonText) expect(html).toContain(buttonText);
  else expect(html).not.toContain("earlier");
});
