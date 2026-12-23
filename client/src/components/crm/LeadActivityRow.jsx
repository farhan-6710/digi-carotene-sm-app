import { Link } from "react-router";

import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { ACTIVITY_KIND_LABELS } from "@/constants/crm/allActivities";

// One activity under All activities. It opens the lead
export function LeadActivityRow({ activity }) {
  return (
    <Link
      to={buildLeadDetailPath(activity.leadId)}
      className="block rounded-lg px-1 py-3 transition-colors hover:bg-muted/40"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 truncate text-sm font-medium text-foreground">
          {activity.title}
        </p>
        <span className="shrink-0 text-xs font-semibold text-muted-foreground">
          {ACTIVITY_KIND_LABELS[activity.kind]}
        </span>
      </div>
      <p className="mt-1 truncate text-xs text-muted-foreground">
        {activity.leadName}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {activity.meta}
      </p>
    </Link>
  );
}
