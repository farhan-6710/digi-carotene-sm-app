import { Link } from "react-router";

import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import type { TodayLeadListProps } from "@/features/crm/types/todayTypes";
import { formatIstDateTime } from "@/features/crm/utils/leadListFormatUtils";

/** Card of compact lead rows (name, owner, last activity, stage). */
export function TodayLeadList({ title, empty, leads, limit }: TodayLeadListProps) {
  const shown = limit ? leads.slice(0, limit) : leads;
  const more = leads.length - shown.length;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5 sm:px-5">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <span className="text-xs text-muted-foreground tabular-nums">{leads.length}</span>
      </div>
      {leads.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted-foreground sm:px-5">{empty}</p>
      ) : (
        <ul className="divide-y divide-border/60">
          {shown.map((lead) => (
            <li key={lead.id} className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
              <div className="min-w-0">
                <Link to={buildLeadDetailPath(lead.id)} className="block truncate text-sm font-medium hover:underline">
                  {lead.name}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  {[lead.owner?.member_name, formatIstDateTime(lead.last_activity_at) || "No activity yet"]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <LeadStageBadge stage={lead.stage} />
            </li>
          ))}
        </ul>
      )}
      {more > 0 ? <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground sm:px-5">+{more} more</p> : null}
    </section>
  );
}
