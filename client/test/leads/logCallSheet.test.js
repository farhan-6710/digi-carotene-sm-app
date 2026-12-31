import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { LogCallSheet } from "@/components/leads/LogCallSheet";
import { FormSheet } from "@/components/shared/FormSheet";
import { AuthContext } from "@/providers/authContext";
import { createLeadCall } from "@/services/leads/leadActivitiesService";
import { makeTestLead } from "./leadTestFixtures";

// A sheet is drawn in a portal, which a server render leaves out
vi.mock("@/components/shared/FormSheet", () => ({ FormSheet: vi.fn(({ children }) => createElement("div", null, children)) }));
vi.mock("@/services/leads/leadActivitiesService", () => ({ createLeadCall: vi.fn(() => new Promise(() => {})) }));

beforeEach(() => vi.useFakeTimers({ now: new Date("2026-12-21T06:00:00Z"), toFake: ["Date"] }));
afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

// Open the form for this lead and press "Save" without a change
async function saveCall(lead) {
  const form = createElement(LogCallSheet, { lead: makeTestLead(lead) });
  const auth = createElement(AuthContext.Provider, { value: { teamMemberId: "me" } }, form);
  const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, auth));
  FormSheet.mock.calls[0][0].onSave();
  await vi.waitFor(() => expect(createLeadCall).toHaveBeenCalled());
  return { html, sent: createLeadCall.mock.calls[0][1] };
}

test("a follow-up that is still to come is not sent, so it keeps its day and its note", async () => {
  const { html, sent } = await saveCall({ next_follow_up_at: "2026-12-24T05:30:00Z" });
  expect(html).toContain("Next follow-up *");
  expect(sent).toEqual({ outcome: null, note: "", duration_minutes: 5, owner_id: "me", follow_up: undefined });
});

test.each([["2026-12-20T05:30:00Z"], [null]])("a new follow-up is sent when the last one is %s", async (next_follow_up_at) => {
  const { sent } = await saveCall({ next_follow_up_at });
  expect(sent.follow_up).toMatchObject({ time: "11:00 AM", note: "" });
});

test("a closed lead needs no next follow-up", async () => {
  const { html, sent } = await saveCall({ stage: "lost" });
  expect(html).not.toContain("Next follow-up *");
  expect(sent.follow_up).toBeUndefined();
});
