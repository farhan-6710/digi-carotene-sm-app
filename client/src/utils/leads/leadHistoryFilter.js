import { readLeadDateRange } from "@/utils/leads/leadDateFilter";
import { groupHistoryByLead, isInPeriod, reachedStage } from "@/utils/analytics-reports/sales-report/salesPeriod";

// True when a filter needs the stage changes of the leads, not only their stage of today
export function needsLeadHistory(filters) {
  return filters.reached !== "" || filters.became.length > 0;
}

// The leads that ever got as far as `reached`, and that moved to one of the stages `became` on the dates `becameIn`.
// They count like the sales report, so a lead that was lost later stays in
export function filterLeadsByHistory(leads, history, filters) {
  const historyByLead = groupHistoryByLead(history);
  const dates = readLeadDateRange(filters.becameIn);
  const becameOne = (lead) =>
    (historyByLead.get(lead.id) ?? []).some(
      (change) => filters.became.includes(change.to_stage) && isInPeriod(change.changed_at, dates),
    );

  return leads.filter(
    (lead) =>
      (filters.reached === "" || reachedStage(lead, filters.reached, historyByLead)) &&
      (filters.became.length === 0 || becameOne(lead)),
  );
}
