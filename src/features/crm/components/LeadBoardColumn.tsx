import { useState } from "react";

import { LeadCard } from "@/features/crm/components/LeadCard";
import type { LeadBoardColumnProps } from "@/features/crm/types/boardImportComponents";
import type { Lead } from "@/features/crm/types/types";
import { sumDealValues } from "@/features/crm/utils/leadBoardUtils";
import { formatDealTotals } from "@/features/crm/utils/leadListFormatUtils";
import { VirtualizedList } from "@/shared/components/VirtualizedList";
import { LEAD_BOARD_CARD_ESTIMATE_PX } from "@/shared/constants/virtualizedList";
import { cn } from "@/shared/lib/utils";
import { Progress } from "@/shared/ui/progress";

/** Stable reference so VirtualizedList does not rebuild row keys every render. */
const getLeadKey = (lead: Lead) => lead.id;

/** One stage column: count + ₹ total, drop target, windowed cards while scrolling. */
export function LeadBoardColumn({
  stage,
  leads,
  canDrag,
  draggingId,
  onDragStart,
  onDragEnd,
  onDropLead,
  fullWidth = false,
  stageOptions,
  onStageChange,
}: LeadBoardColumnProps) {
  const [isOver, setIsOver] = useState(false);

  return (
    <section
      aria-label={`${stage.label} column`}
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
        "flex shrink-0 flex-col rounded-2xl border border-border bg-muted/40",
        fullWidth ? "w-full" : "w-72",
        isOver && "border-primary bg-primary/5",
      )}
    >
      <header className="flex items-baseline justify-between gap-2 px-3 py-2.5">
        <h3 className="text-sm font-semibold text-foreground">
          {stage.label} <span className="font-normal text-muted-foreground">· {leads.length}</span>
        </h3>
        <span className="text-xs font-medium text-muted-foreground">
          {formatDealTotals(sumDealValues(leads))} · {stage.probability}%
        </span>
      </header>
      <Progress value={stage.probability} className="mx-3 mb-2 h-1 w-auto" aria-label="Stage win chance" />
      <VirtualizedList
        items={leads}
        estimateSize={LEAD_BOARD_CARD_ESTIMATE_PX}
        getItemKey={getLeadKey}
        className={cn("px-2 pb-2", !fullWidth && "max-h-[calc(100vh-18rem)] min-h-24")}
        empty={<p className="px-2 py-6 text-center text-xs text-muted-foreground">No leads</p>}
        onWheel={(event) => event.stopPropagation()}
      >
        {(lead) => (
          <div className="pr-0.5 pb-2">
            <LeadCard
              lead={lead}
              // Mobile passes stageOptions instead of HTML5 drag (poor on touch).
              draggable={canDrag(lead) && !stageOptions}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              stageOptions={stageOptions && canDrag(lead) ? stageOptions : undefined}
              onStageChange={
                onStageChange && canDrag(lead)
                  ? (next) => onStageChange(lead.id, next)
                  : undefined
              }
            />
          </div>
        )}
      </VirtualizedList>
    </section>
  );
}
