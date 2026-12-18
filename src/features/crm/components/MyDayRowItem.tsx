import { Link } from "react-router";
import { MessageCircle, Phone } from "lucide-react";

import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import type { MyDayRowItemProps } from "@/features/crm/types/myDayComponents";
import { whatsAppUrl } from "@/features/crm/utils/leadPhoneUtils";
import { MemberInitialsAvatar } from "@/shared/components/MemberInitialsAvatar";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Lead, when, stage; then Call / WhatsApp icons and the one main action. */
export function MyDayRowItem({ row }: MyDayRowItemProps) {
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-5">
      <MemberInitialsAvatar name={row.name} className="bg-muted text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Link to={buildLeadDetailPath(row.leadId)} className="truncate text-sm font-medium hover:underline">
            {row.name}
          </Link>
          {row.stage ? <LeadStageBadge stage={row.stage} /> : null}
        </div>
        <p className={cn("truncate text-xs", row.overdue ? "font-medium text-destructive" : "text-muted-foreground")}>
          {row.meta}
        </p>
        {row.note ? <p className="line-clamp-2 text-xs text-muted-foreground" title={row.note}>{row.note}</p> : null}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {row.phone ? (
          <>
            <Button asChild size="icon-sm" variant="outline" aria-label={`Call ${row.name}`} title="Call">
              <a href={`tel:${row.phone}`}><Phone /></a>
            </Button>
            <Button asChild size="icon-sm" variant="outline" aria-label={`WhatsApp ${row.name}`} title="WhatsApp">
              <a href={whatsAppUrl(row.phone)} target="_blank" rel="noreferrer"><MessageCircle /></a>
            </Button>
          </>
        ) : null}
        {row.onReschedule ? (
          <Button type="button" size="sm" variant="ghost" onClick={row.onReschedule}>
            Reschedule
          </Button>
        ) : null}
        {row.onLog ? (
          <Button type="button" size="sm" onClick={row.onLog}>
            {row.logLabel ?? "Log outcome"}
          </Button>
        ) : null}
      </div>
    </li>
  );
}
