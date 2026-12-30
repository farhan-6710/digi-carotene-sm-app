import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";

describe("the names of the leads and their numbers", () => {
  it("refreshes every list, page and number that is made from leads after a lead or its activities changed", async () => {
    const queryClient = new QueryClient();
    const leadKeys = [
      QUERY_KEYS.LEADS_LIST,
      QUERY_KEYS.DELETED_LEADS,
      QUERY_KEYS.LEADS_COUNTS(null),
      QUERY_KEYS.OVERDUE_FOLLOW_UPS,
      QUERY_KEYS.SALES_REPORT("2026-01-01T00:00:00.000Z", "2026-01-31T00:00:00.000Z"),
      QUERY_KEYS.SALES_REPORT(undefined, undefined),
      QUERY_KEYS.LEAD("l1"),
      QUERY_KEYS.LEAD_MATCHING_CLIENTS("l1"),
      QUERY_KEYS.LEAD_ACTIVITIES,
      QUERY_KEYS.LEAD_MEETINGS({ when: "past" }, 1),
      QUERY_KEYS.FOLLOW_UPS("m1", null),
      QUERY_KEYS.CLIENT_SALES_HISTORY("l1"),
    ];
    [...leadKeys, QUERY_KEYS.CRM_SETTINGS].forEach((key) => queryClient.setQueryData(key, {}));

    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });

    leadKeys.forEach((key) => expect(queryClient.getQueryState(key).isInvalidated).toBe(true));
    expect(queryClient.getQueryState(QUERY_KEYS.CRM_SETTINGS).isInvalidated).toBe(false);
  });
});
