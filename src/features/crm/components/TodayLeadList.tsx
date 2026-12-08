import { Link } from "react-router";

import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { LeadWinProgress } from "@/features/crm/components/LeadWinProgress";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import type { TodayLeadListProps } from "@/features/crm/types/todayTypes";
import { formatIstDateTime } from "@/features/crm/utils/leadListFormatUtils";

/** Compact lead rows with their last activity time. */
export function TodayLeadList({ title, empty, leads }: TodayLeadListProps) {
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold">{title}</h2>
      {leads.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {leads.map((lead) => (
            <li key={lead.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <Link to={buildLeadDetailPath(lead.id)} className="font-medium hover:underline">
                {lead.name}
              </Link>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                {[lead.owner?.member_name, formatIstDateTime(lead.last_activity_at) || "No activity yet"]
                  .filter(Boolean)
                  .join(" · ")}
                <LeadStageBadge stage={lead.stage} />
                <LeadWinProgress stage={lead.stage} className="w-28" />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
