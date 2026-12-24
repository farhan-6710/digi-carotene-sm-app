import { LEAD_NO_SOURCE, LEAD_PARAM } from "@/constants/crm/leadList";
import { LEADS_PATH } from "@/constants/routes/crmRoutes";
import { toLeadDateRange } from "@/utils/crm/leadDateRange";

// Leads list URL for a number of the sales report (comma-separated multi values)
export function buildSalesLeadsLink(scope, options = {}) {
  const params = new URLSearchParams();
  const owners = options.ownerId ? [options.ownerId] : scope.filters.ownerIds;
  const sources = options.source !== undefined ? [options.source ?? LEAD_NO_SOURCE] : scope.filters.sources;

  if (options.stages?.length) params.set(LEAD_PARAM.STAGE, options.stages.join(","));
  if (owners.length) params.set(LEAD_PARAM.OWNER, owners.join(","));
  if (sources.length) params.set(LEAD_PARAM.SOURCE, sources.join(","));
  if (options.followUp) params.set(LEAD_PARAM.FOLLOW_UP, options.followUp);

  if (options.dateField && scope.period) {
    const key = options.dateField === "created" ? LEAD_PARAM.CREATED : LEAD_PARAM.MOVED;
    params.set(key, toLeadDateRange(scope.period));
  }

  const query = params.toString();
  return query ? `${LEADS_PATH}?${query}` : LEADS_PATH;
}
