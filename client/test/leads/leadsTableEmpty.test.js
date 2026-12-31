import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";

import { LeadsTable } from "@/components/leads/LeadsTable";
import { DataTable } from "@/components/shared/DataTable";
import { AuthContext } from "@/providers/authContext";
import { parseLeadFilters } from "@/utils/leads/leadListParams";

// Only what the table is told to show when it is empty counts here
vi.mock("@/components/shared/DataTable", () => ({ DataTable: vi.fn(({ emptyMessage }) => emptyMessage) }));

beforeEach(() => vi.clearAllMocks());

const ADMIN = { is_admin: true };
const ONLY_READ = { permissions: { leads: { read: "all" } } };

// address: the filters as they stand in the address
function show({ address = "", showDeleted = false, access = ADMIN }) {
  const filters = parseLeadFilters(new URLSearchParams(address));
  const props = { matchingLeads: [], list: { page: 1, filters }, columns: [], showDeleted };
  const html = renderToStaticMarkup(
    createElement(AuthContext.Provider, { value: { teamMemberId: "me", access } }, createElement(LeadsTable, props)),
  );
  return { html, button: DataTable.mock.calls[0][0].emptyAction?.label };
}

test.each([
  ["a filter that finds nothing", { address: "stage=new" }, "No leads match these filters.", undefined],
  ["a filter on the deleted leads", { address: "q=asha", showDeleted: true }, "No leads match these filters.", undefined],
  ["no deleted leads", { showDeleted: true }, "No deleted leads.", undefined],
  ["no leads yet", {}, "No leads yet. Add the first one.", "Add lead"],
])("%s", (_name, options, text, buttonLabel) => {
  const { html, button } = show(options);
  expect(html).toContain(text);
  expect(html.includes("Clear filters")).toBe(Boolean(options.address));
  expect(button).toBe(buttonLabel);
});

test("who may not add leads is not asked to", () => {
  expect(show({ access: ONLY_READ })).toEqual({ html: "No leads yet.", button: undefined });
});
