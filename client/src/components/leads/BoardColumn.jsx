import { useState } from "react";

import { BoardCard } from "@/components/leads/BoardCard";
import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { VirtualizedList } from "@/components/shared/VirtualizedList";
import { LEAD_BOARD_CARD_ESTIMATE_PX } from "@/constants/shared/virtualizedList";
import { cn } from "@/lib/utils";
import { sumDealValues } from "@/utils/crm/leadBoardUtils";
import { formatDealTotals } from "@/utils/crm/leadListFormatUtils";

// Stays the same function, so VirtualizedList does not measure every card again
const getLeadKey = (lead) => lead.id;

// One stage of the board with its leads. A lead can be dropped on it. cardProps: what every BoardCard gets
export function BoardColumn({ stage, leads, isFullWidth, draggingId, canMove, onDropLead, cardProps }) {
  const [isOver, setIsOver] = useState(false);

  return (
    <section
      aria-label={stage.label}
      onDragOver={(event) => {
        if (!draggingId) return;
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        const leadId = event.dataTransfer.getData("text/plain");
        if (leadId) onDropLead(leadId, stage.key);
      }}
      className={cn(
        "flex shrink-0 flex-col rounded-xl border bg-muted transition-colors",
        isFullWidth ? "w-full" : "w-68",
        isOver && "border-brand bg-secondary",
      )}
    >
      <header className="space-y-1 px-3 py-3">
        <h2 className="flex items-center justify-between gap-2 font-semibold">
          <LeadStageLabel stage={stage.key} />
          <span className="tabular-nums">{leads.length}</span>
        </h2>
        <p className="text-xs text-muted-foreground">{formatDealTotals(sumDealValues(leads))}</p>
        <p className="text-xs text-muted-foreground">{stage.probability}% win chance</p>
      </header>
      <VirtualizedList
        items={leads}
        estimateSize={LEAD_BOARD_CARD_ESTIMATE_PX}
        getItemKey={getLeadKey}
        className={cn("px-2 pb-2", !isFullWidth && "max-h-[calc(100vh-14rem)] min-h-24")}
        empty={<p className="px-2 py-6 text-center text-xs text-muted-foreground">No leads in this stage</p>}
      >
        {(lead) => (
          <div className="pb-2">
            <BoardCard lead={lead} canMove={canMove(lead)} {...cardProps} />
          </div>
        )}
      </VirtualizedList>
    </section>
  );
}
