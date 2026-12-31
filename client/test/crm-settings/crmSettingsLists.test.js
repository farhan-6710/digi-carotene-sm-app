import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { AssignmentRulesCard } from "@/components/crm-settings/AssignmentRulesCard";
import { PicklistEditorCard } from "@/components/crm-settings/PicklistEditorCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";

const RULE = { id: "r1", name: "Diwali leads", conditions: {}, strategy: "round_robin", member_ids: [], active: true };

// data: the answers that are there, by query key. failedKey: the query that did not load
function show(component, props, data, failedKey) {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retryOnMount: false } } });
  data.forEach(([queryKey, answer]) => client.setQueryData(queryKey, answer));
  if (failedKey) {
    client.getQueryCache().build(client, { queryKey: failedKey }).setState({ status: "error", error: new Error("No connection") });
  }
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(component, props)));
}

const MEMBERS = [QUERY_KEYS.TEAM_MEMBERS, []];
const rules = (list) => [QUERY_KEYS.ASSIGNMENT_RULES, list];

test("the assignment rules show, or say what to do when there are none", () => {
  expect(show(AssignmentRulesCard, {}, [MEMBERS, rules([RULE])])).toContain("Diwali leads");
  expect(show(AssignmentRulesCard, {}, [MEMBERS, rules([])])).toContain("Add a rule to share leads");
  const readOnly = show(AssignmentRulesCard, { readOnly: true }, [MEMBERS, rules([])]);
  expect(readOnly).toContain("No rules yet");
  expect(readOnly).not.toContain("Add a rule");
});

test("without the members the rules are still loading", () => {
  const html = show(AssignmentRulesCard, {}, [rules([RULE])]);
  expect(html).not.toContain("Diwali leads");
  expect(html).not.toContain("No rules yet");
});

test.each([
  ["rules", QUERY_KEYS.ASSIGNMENT_RULES, [MEMBERS]],
  ["members", QUERY_KEYS.TEAM_MEMBERS, [rules([RULE])]],
])("%s that did not load show the error, never an empty list", (_name, failedKey, data) => {
  const html = show(AssignmentRulesCard, {}, data, failedKey);
  expect(html).toContain("No connection");
  expect(html).not.toContain("No rules yet");
  expect(html).not.toContain("Diwali leads");
});

test("an empty picklist asks for the first value, but only who may add it", () => {
  const noValues = [[QUERY_KEYS.CRM_SETTINGS, { settings: null, picklists: [] }]];
  expect(show(PicklistEditorCard, { type: "source" }, noValues)).toContain("No values yet. Add the first one.<");
  expect(show(PicklistEditorCard, { type: "source", readOnly: true }, noValues)).toContain("No values yet.<");
});
