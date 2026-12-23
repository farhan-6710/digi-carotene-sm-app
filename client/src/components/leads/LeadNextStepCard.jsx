import { CalendarClock, CheckSquare, Users } from "lucide-react";

import { LeadOpenItem } from "@/components/leads/LeadOpenItem";
import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { cn } from "@/lib/utils";
import { isLeadWaitingForMe } from "@/utils/crm/leadNextStepUtils";
import { isOpenStage } from "@/utils/crm/leadStageUtils";
import { openTimelineItems } from "@/utils/crm/leadTimelineDayUtils";

// What to do next with this lead, and one main button to log what happened. Orange when it waits for the person looking.
// onOpen gets the name of the form to open, onCloseItem the open item that is done
export function LeadNextStepCard({ lead, entries, onOpen, onCloseItem }) {
  const { teamMemberId } = useAuth();
  const { picklistLabel } = useCrmConfig();
  const [nextItem, ...otherItems] = openTimelineItems(entries);
  const isOpen = isOpenStage(lead.stage);
  const isWon = lead.stage === "won";
  const hasFollowUp = entries.some((entry) => entry.kind === "follow_up" && entry.isOpen);

  const emptyText = isWon
    ? "This lead is won. Make it a client to start the work."
    : isOpen
      ? "Nothing planned yet. Call them, then log what happened and when to talk again."
      : `This lead is closed${lead.lost_reason ? `: ${picklistLabel("lost_reason", lead.lost_reason)}` : ""}.`;

  return (
    <FadeIn
      as="section"
      className={cn(
        "space-y-4 raised-card p-4 sm:p-5",
        isLeadWaitingForMe(lead, teamMemberId) && "border-attention-line [--face:var(--attention-soft)]",
      )}
    >
      <h2 className="section-title">Next step</h2>
      {nextItem ? <LeadOpenItem item={nextItem} isNext onDone={() => onCloseItem(nextItem)} /> : <p>{emptyText}</p>}

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {isWon ? (
          <Button type="button" className="max-sm:col-span-2" onClick={() => onOpen("convert")}>
            Make it a client
          </Button>
        ) : null}
        <Button type="button" variant={isWon ? "outline" : "accent"} className="max-sm:col-span-2" onClick={() => onOpen("log")}>
          Log what happened
        </Button>
        {isOpen ? (
          <Button type="button" variant="outline" onClick={() => onOpen("followUp")}>
            <CalendarClock className="max-sm:hidden" aria-hidden="true" /> {hasFollowUp ? "Reschedule" : "Set follow-up"}
          </Button>
        ) : null}
        <Button type="button" variant="outline" onClick={() => onOpen("meeting")}>
          <Users className="max-sm:hidden" aria-hidden="true" /> Plan meeting
        </Button>
        <Button type="button" variant="outline" className={cn(isOpen && "max-sm:col-span-2")} onClick={() => onOpen("task")}>
          <CheckSquare className="max-sm:hidden" aria-hidden="true" /> Add task
        </Button>
      </div>

      {otherItems.length > 0 ? (
        <div className="border-t pt-3">
          <h3 className="text-xs font-semibold text-muted-foreground">Also open</h3>
          <ul className="divide-y">
            {otherItems.map((item) => (
              <li key={item.id} className="py-3 last:pb-0">
                <LeadOpenItem item={item} onDone={() => onCloseItem(item)} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </FadeIn>
  );
}
