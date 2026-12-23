import { ChevronRight } from "lucide-react";
import { Link } from "react-router";

import { LEADS_MANAGEMENT_PATH } from "@/constants/routes/crmRoutes";
import { SCOPE_ALL } from "@/constants/crm/today";
import { cn } from "@/lib/utils";

// The numbers of the day, and how many open leads have no next step
export function TodayGlance({ today, noNextStepCount, scope }) {
  const ownerQuery = scope === SCOPE_ALL ? "" : `&owner=${scope}`;
  const load = [
    { label: "Overdue", value: today.overdue.length, alert: today.overdue.length > 0 },
    { label: "Meetings", value: today.meetings.length },
    { label: "Due today", value: today.due_today.length },
    { label: "New to contact", value: today.new_leads.length },
  ];

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <h2 className="border-b border-border px-4 py-2.5 text-sm font-semibold text-foreground sm:px-5">At a glance</h2>
      <dl className="grid grid-cols-2 gap-px bg-border">
        {load.map((item) => (
          <div key={item.label} className="bg-card px-4 py-3 sm:px-5">
            <dd className={cn("text-2xl font-semibold tracking-tight tabular-nums", item.alert ? "text-destructive" : "text-foreground")}>
              {item.value}
            </dd>
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
          </div>
        ))}
      </dl>
      <div className="border-t border-border">
        <Link
          to={`${LEADS_MANAGEMENT_PATH}?followUp=none${ownerQuery}`}
          className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm hover:bg-muted/50 sm:px-5"
        >
          <span className="text-muted-foreground">Open leads with no next step</span>
          <span className="flex items-center gap-1 font-semibold tabular-nums">
            {noNextStepCount}
            <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </span>
        </Link>
      </div>
    </section>
  );
}
