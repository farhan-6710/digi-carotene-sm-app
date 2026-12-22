import { format } from "date-fns";

import { LEADS_LINK_PARAM } from "@/features/crm/constants/salesDashboard";
import { LEADS_MANAGEMENT_PATH } from "@/features/crm/constants/routes";

/** Leads list URL for a dashboard number (comma-separated multi values). */
export function buildSalesLeadsLink(scope, options = {}) {
  const params = new URLSearchParams();
  const owners = options.ownerId ? [options.ownerId] : scope.filters.ownerIds;
  const sources = options.source !== undefined ? [options.source ?? ""] : scope.filters.sources;

  if (options.stages?.length) params.set(LEADS_LINK_PARAM.STAGE, options.stages.join(","));
  if (owners.length) params.set(LEADS_LINK_PARAM.OWNER, owners.join(","));
  if (sources.filter(Boolean).length) params.set(LEADS_LINK_PARAM.SOURCE, sources.filter(Boolean).join(","));
  if (options.followUp) params.set(LEADS_LINK_PARAM.FOLLOW_UP, options.followUp);

  if (options.dateField && scope.period) {
    const created = options.dateField === "created";
    if (scope.isThisMonth) {
      params.set(created ? LEADS_LINK_PARAM.CREATED : LEADS_LINK_PARAM.MOVED, "this_month");
    } else {
      params.set(created ? LEADS_LINK_PARAM.CREATED_FROM : LEADS_LINK_PARAM.MOVED_FROM, format(scope.period.from, "yyyy-MM-dd"));
      params.set(created ? LEADS_LINK_PARAM.CREATED_TO : LEADS_LINK_PARAM.MOVED_TO, format(scope.period.to, "yyyy-MM-dd"));
    }
  }

  const query = params.toString();
  return query ? `${LEADS_MANAGEMENT_PATH}?${query}` : LEADS_MANAGEMENT_PATH;
}
