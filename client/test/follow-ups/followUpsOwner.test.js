import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";

import { FollowUpsToDo } from "@/components/follow-ups/FollowUpsToDo";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { FollowUpsPage } from "@/pages/team/FollowUpsPage";
import { AuthContext } from "@/providers/authContext";

// Only what the page gives to the list and to the picker counts here
vi.mock("@/components/layout/PageLayout", () => ({
  PageLayout: ({ wideAction, children }) => createElement(Fragment, null, wideAction, children),
}));
vi.mock("@/components/follow-ups/FollowUpsToDo", () => ({ FollowUpsToDo: vi.fn(() => null) }));
vi.mock("@/components/shared/FilterSelect", () => ({ FilterSelect: vi.fn(() => null) }));

const ADMIN = { is_admin: true };
const ONLY_OWN = { permissions: { leads: { read: "own" } } };
const member = (id, member_name) => ({ id, member_name, role: ADMIN });
const LEADS = [{ id: "l1", owner_id: "me-id" }, { id: "l2", owner_id: "asha" }, { id: "l3", owner_id: null }];

beforeEach(() => vi.clearAllMocks());

// Whose leads the page shows, and the choices of the picker
function openPage(address, { access = ADMIN } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(QUERY_KEYS.TEAM_MEMBERS, [member("me-id", "Farah"), member("asha", "Asha")]);
  client.setQueryData(QUERY_KEYS.CRM_SETTINGS, { settings: {}, picklists: [] });
  client.setQueryData(QUERY_KEYS.LEADS_LIST, LEADS);
  const page = createElement(MemoryRouter, { initialEntries: [`/follow-ups${address}`] }, createElement(FollowUpsPage));
  const auth = createElement(AuthContext.Provider, { value: { teamMemberId: "me-id", access } }, page);
  renderToStaticMarkup(createElement(QueryClientProvider, { client }, auth));

  const list = FollowUpsToDo.mock.calls[0][0];
  const picker = FilterSelect.mock.calls[0]?.[0];
  return {
    scope: list.scope,
    ownerId: list.ownerId,
    leads: list.leads.map((lead) => lead.id),
    picked: picker?.value,
    choices: picker?.options.map((option) => option.label),
  };
}

const MINE = { scope: "me", ownerId: "me-id", leads: ["l1"], picked: "me", choices: ["Everyone", "Me", "Asha"] };
const OF_ASHA = { ...MINE, scope: "asha", ownerId: "asha", leads: ["l2"], picked: "asha" };
const OF_EVERYONE = { ...MINE, scope: "all", ownerId: null, leads: ["l1", "l2", "l3"], picked: "all" };

test.each([
  ["the leads of everyone when nobody is picked, also those without an owner", "", OF_EVERYONE],
  ["the leads of everyone for an older link", "?owner=all", OF_EVERYONE],
  ["the own leads", "?owner=me", MINE],
  ["the own id in the address as Me", "?owner=me-id", MINE],
  ["the leads of the picked person", "?owner=asha", OF_ASHA],
  ["someone who left the team as an extra choice", "?owner=gone",
    { scope: "gone", ownerId: "gone", leads: [], picked: "gone", choices: ["Everyone", "Me", "Asha", "Unknown"] }],
])("the page shows %s", (_name, address, wanted) => {
  expect(openPage(address)).toEqual(wanted);
});

test("who may read only their own leads sees those and no picker, whatever the address says", () => {
  const { scope, ownerId, leads, picked } = openPage("?owner=asha", { access: ONLY_OWN });
  expect({ scope, ownerId, leads, picked }).toEqual({ scope: "me", ownerId: "me-id", leads: ["l1"], picked: undefined });
});
