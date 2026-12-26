import { CalendarClock, CheckSquare, Ellipsis, Users } from "lucide-react";

import { LeadOpenItem } from "@/components/leads/LeadOpenItem";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { getClosedLeadText } from "@/utils/crm/leadNextStepUtils";
import { isOpenStage } from "@/utils/crm/leadStageUtils";

// What to do next with a lead, with one main button. It is the last row of the top card.
// Without canEdit there are no buttons
export function LeadNextStep({ lead, canEdit, openItems, onOpen, onCloseItem }) {
  const { picklistLabel } = useCrmConfig();
  const isOpen = isOpenStage(lead.stage);
  const isWon = lead.stage === "won";
  const nextItem = isOpen ? openItems[0] : null;
  const hasFollowUp = openItems.some((item) => item.kind === "follow_up");
  const openText = canEdit ? "Nothing planned yet. Call them, then log what happened and when to talk again." : "Nothing planned yet.";
  const text = isOpen
    ? openText
    : getClosedLeadText(lead, picklistLabel);

  return (
    <section aria-label="Next step" className="space-y-1.5">
      <h2 className="text-xs text-muted-foreground">Next step</h2>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-72">
          {nextItem ? (
            <LeadOpenItem item={nextItem} isNext onDone={canEdit ? () => onCloseItem(nextItem) : undefined} />
          ) : (
            <p className="font-medium wrap-anywhere">{text}</p>
          )}
        </div>

        {canEdit ? (
          <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
            {isWon ? (
              <Button type="button" variant="accent" className="max-sm:w-full" onClick={() => onOpen("convert")}>
                Make it a client
              </Button>
            ) : null}
            <Button
              type="button"
              variant={isWon ? "outline" : "accent"}
              className={isOpen ? "max-sm:w-full" : "max-sm:flex-1"}
              onClick={() => onOpen("log")}
            >
              Log what happened
            </Button>
            {isOpen ? (
              <Button type="button" variant="outline" className="max-sm:flex-1" onClick={() => onOpen("followUp")}>
                <CalendarClock className="max-sm:hidden" aria-hidden="true" />
                {hasFollowUp ? "Reschedule" : "Set follow-up"}
              </Button>
            ) : null}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" size="icon" aria-label="Plan something else">
                  <Ellipsis aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => onOpen("meeting")}>
                  <Users aria-hidden="true" /> Plan meeting
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onOpen("task")}>
                  <CheckSquare aria-hidden="true" /> Add task
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
      </div>
    </section>
  );
}
