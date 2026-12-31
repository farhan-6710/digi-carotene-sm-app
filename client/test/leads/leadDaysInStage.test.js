import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { LeadHero } from "@/components/leads/LeadHero";
import { LeadsBoardCard } from "@/components/leads/LeadsBoardCard";
import { AuthContext } from "@/providers/authContext";
import { makeTestLead } from "./leadTestFixtures";

beforeEach(() => vi.useFakeTimers({ now: new Date("2026-12-21T06:00:00Z"), toFake: ["Date"] }));
afterEach(() => vi.useRealTimers());

function show(component, stage_changed_at) {
  const element = createElement(component, { lead: makeTestLead({ stage_changed_at }) });
  const auth = createElement(AuthContext.Provider, { value: { teamMemberId: "me", access: { is_admin: true } } }, element);
  const page = createElement(MemoryRouter, null, auth);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, page));
}

test.each([
  ["2026-12-21T05:00:00Z", "Stage, since today<", "New here today<"],
  ["2026-12-20T05:00:00Z", "Stage, for 1 day<", "1 day here<"],
  ["2026-12-18T05:00:00Z", "Stage, for 3 days<", "3 days here<"],
])("a lead in its stage since %s", (stageChangedAt, pageText, cardText) => {
  expect(show(LeadHero, stageChangedAt)).toContain(pageText);
  expect(show(LeadsBoardCard, stageChangedAt)).toContain(cardText);
});
