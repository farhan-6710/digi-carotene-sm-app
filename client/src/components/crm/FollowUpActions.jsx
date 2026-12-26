import { Check, CalendarClock, Ellipsis, MessageCircle, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePermission } from "@/hooks/shared/usePermission";
import { whatsAppUrl } from "@/utils/crm/leadPhoneUtils";
import { isOpenStage } from "@/utils/crm/leadStageUtils";

// Call or message the lead of a row, then log what happened. onOpen gets the form to open: log, done or reschedule.
// Who may not change the lead can only call or message
export function FollowUpActions({ row, onOpen }) {
  const canUpdate = usePermission().can("leads.update", row.lead);
  const { phone_e164: phone, stage } = row.lead;
  const { name } = row.lead;
  const isFollowUp = row.kind === "late" || row.kind === "today";
  // A closed lead gets no next step, so its old follow-up can only be done. A meeting is done with its result
  const canLog = row.kind !== "meeting" && isOpenStage(stage);
  const doneLabel = row.kind === "meeting" ? "Add result" : "Mark as done";

  return (
    <div className="flex items-center gap-1.5 md:justify-end">
      {phone ? (
        <>
          <Button asChild size="icon-sm" variant="outline" title="Call">
            <a href={`tel:${phone}`} aria-label={`Call ${name}`}>
              <Phone />
            </a>
          </Button>
          <Button asChild size="icon-sm" variant="outline" title="WhatsApp">
            <a href={whatsAppUrl(phone)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${name}`}>
              <MessageCircle />
            </a>
          </Button>
        </>
      ) : null}
      {canUpdate ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="max-md:flex-1"
          aria-label={`${canLog ? "Log what happened" : doneLabel}: ${name}`}
          onClick={() => onOpen(canLog ? "log" : "done")}
        >
          {canLog ? "Log" : doneLabel}
        </Button>
      ) : null}
      {canUpdate && isFollowUp ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="icon-sm" variant="ghost" aria-label={`More for ${name}`}>
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onSelect={() => onOpen("reschedule")}>
              <CalendarClock aria-hidden="true" /> Reschedule
            </DropdownMenuItem>
            {canLog ? (
              <DropdownMenuItem onSelect={() => onOpen("done")}>
                <Check aria-hidden="true" /> Done without a call
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}
