import { LEAD_NO_SOURCE, LEAD_PARAM } from "@/constants/leads/leadList";
import { LEADS_PATH } from "@/constants/routes/crmRoutes";
import { toLeadDateRange } from "@/utils/leads/leadDateFilter";

// Leads list URL for a number of the sales report (comma-separated multi values).
// reached: the leads that ever got that far. becameInPeriod: those that moved to one of these stages in the period
export function buildSalesLeadsLink(scope, options = {}) {
  const params = new URLSearchParams();
  const owners = options.ownerId ? [options.ownerId] : scope.filters.ownerIds;
  const sources = options.source !== undefined ? [options.source ?? LEAD_NO_SOURCE] : scope.filters.sources;

  if (options.stages?.length) params.set(LEAD_PARAM.STAGE, options.stages.join(","));
  if (owners.length) params.set(LEAD_PARAM.OWNER, owners.join(","));
  if (sources.length) params.set(LEAD_PARAM.SOURCE, sources.join(","));
  if (options.followUp) params.set(LEAD_PARAM.FOLLOW_UP, options.followUp);

  if (options.reached) params.set(LEAD_PARAM.REACHED, options.reached);
  if (options.becameInPeriod) params.set(LEAD_PARAM.BECAME, options.becameInPeriod.join(","));

  if (scope.period) {
    const dates = toLeadDateRange(scope.period);
    if (options.createdInPeriod) params.set(LEAD_PARAM.CREATED, dates);
    if (options.becameInPeriod) params.set(LEAD_PARAM.BECAME_IN, dates);
  }

  const query = params.toString();
  return query ? `${LEADS_PATH}?${query}` : LEADS_PATH;
}
