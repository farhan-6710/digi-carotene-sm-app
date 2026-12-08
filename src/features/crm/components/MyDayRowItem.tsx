import { Link } from "react-router";
import { MessageCircle, Phone } from "lucide-react";

import { LeadWinProgress } from "@/features/crm/components/LeadWinProgress";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import type { MyDayRowItemProps } from "@/features/crm/types/myDayComponents";
import { whatsAppUrl } from "@/features/crm/utils/leadPhoneUtils";
import { Button } from "@/shared/ui/button";

/** Lead name and time, with Call, WhatsApp, Log and Reschedule actions. */
export function MyDayRowItem({ row }: MyDayRowItemProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <Link to={buildLeadDetailPath(row.leadId)} className="font-medium hover:underline">
          {row.name}
        </Link>
        <p className={row.overdue ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>{row.meta}</p>
        {row.stage ? <LeadWinProgress stage={row.stage} className="mt-1 w-40" /> : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {row.phone ? (
          <>
            <Button asChild type="button" size="sm" variant="outline">
              <a href={`tel:${row.phone}`}><Phone className="size-3.5" /> Call</a>
            </Button>
            <Button asChild type="button" size="sm" variant="outline">
              <a href={whatsAppUrl(row.phone)} target="_blank" rel="noreferrer">
                <MessageCircle className="size-3.5" /> WhatsApp
              </a>
            </Button>
          </>
        ) : null}
        {row.onLog ? (
          <Button type="button" size="sm" onClick={row.onLog}>
            {row.logLabel ?? "Log outcome"}
          </Button>
        ) : null}
        {row.onReschedule ? (
          <Button type="button" size="sm" variant="outline" onClick={row.onReschedule}>
            Reschedule
          </Button>
        ) : null}
      </div>
    </li>
  );
}
