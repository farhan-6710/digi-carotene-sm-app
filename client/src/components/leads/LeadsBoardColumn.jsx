import { useState } from "react";

import { LeadsBoardCard } from "@/components/leads/LeadsBoardCard";
import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { VirtualizedList } from "@/components/shared/VirtualizedList";
import { LEAD_BOARD_CARD_ESTIMATE_PX } from "@/constants/shared/virtualizedList";
import { cn } from "@/lib/utils";
import { sumDealValues } from "@/utils/leads/leadTotals";
import { formatDealTotals } from "@/utils/leads/leadFormats";

// Stays the same function, so VirtualizedList does not measure every card again
const getLeadKey = (lead) => lead.id;

// One stage of the board with its leads. A lead can be dropped on it
export function LeadsBoardColumn({ stage, leads, isFullWidth, isDragging, onDraggingChange, canMove, onMove }) {
  const [isOver, setIsOver] = useState(false);

  return (
    <section
      aria-label={stage.label}
      onDragOver={(event) => {
        if (!isDragging) return;
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        const leadId = event.dataTransfer.getData("text/plain");
        if (leadId) onMove(leadId, stage.key);
      }}
      className={cn(
        "flex shrink-0 flex-col raised-card",
        isFullWidth ? "w-full" : "w-68",
        isOver && "border-primary [--face:var(--secondary)]",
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
            <LeadsBoardCard lead={lead} canMove={canMove(lead)} onMove={onMove} onDraggingChange={onDraggingChange} />
          </div>
        )}
      </VirtualizedList>
    </section>
  );
}
