import { useState } from "react";

import { LeadsBoardCard } from "@/components/leads/LeadsBoardCard";
import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { Badge } from "@/components/reui/badge";
import { LongList } from "@/components/shared/LongList";
import { cn } from "@/lib/utils";
import { sumDealValues } from "@/utils/leads/leadTotals";
import { formatDealTotals } from "@/utils/leads/leadFormats";

// The guessed height of a card with its gap, until the card is on the screen and measured
const CARD_HEIGHT_PX = 140;

// Stays the same function, so LongList does not measure every card again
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
        "flex shrink-0 flex-col card-surface",
        isFullWidth ? "w-full" : "w-68",
        isOver && "border-primary bg-chosen",
      )}
    >
      <header className="space-y-0.5 px-3 py-2.5">
        <h2 className="flex items-center justify-between gap-2 font-semibold">
          <LeadStageLabel stage={stage.key} />
          <Badge variant="primary-light" className="tabular-nums">{leads.length}</Badge>
        </h2>
        <p className="text-xs text-muted-foreground">{formatDealTotals(sumDealValues(leads))}</p>
        <p className="text-xs text-muted-foreground">{stage.probability}% win chance</p>
      </header>
      <LongList
        items={leads}
        estimateSize={CARD_HEIGHT_PX}
        getItemKey={getLeadKey}
        className={cn("px-2 pb-2", !isFullWidth && "max-h-[calc(100vh-14rem)] min-h-24")}
        empty={<p className="px-2 py-6 text-center text-xs text-muted-foreground">No leads in this stage</p>}
      >
        {(lead) => (
          <div className="pb-2">
            <LeadsBoardCard lead={lead} canMove={canMove(lead)} onMove={onMove} onDraggingChange={onDraggingChange} />
          </div>
        )}
      </LongList>
    </section>
  );
}
