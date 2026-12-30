import { useMemo, useState } from "react";

import { LeadsBoardColumn } from "@/components/leads/LeadsBoardColumn";
import { BoardSkeleton } from "@/components/shared/BoardSkeleton";
import { FadeIn } from "@/components/shared/FadeIn";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { boardStages, groupLeadsByStage } from "@/utils/leads/leadsBoard";

const NO_LEADS = [];

// The leads by stage: all columns next to each other, on a phone one at a time. list: what useLeadListFilters gives
export function LeadsBoard({ leads, isLoading, list, canMove, onMove }) {
  const { stages } = useCrmSettings();
  const [isDragging, setIsDragging] = useState(false);
  const columns = boardStages(stages, list.showClosed);
  const leadsByStage = useMemo(() => groupLeadsByStage(leads), [leads]);
  const leadsIn = (stage) => leadsByStage.get(stage.key) ?? NO_LEADS;
  // The one column of a phone is in the address, so Back returns to it
  const phoneColumn = columns.find((stage) => stage.key === list.boardStage) ?? columns[0];

  const moving = { isDragging, onDraggingChange: setIsDragging, canMove, onMove };

  if (isLoading) return <BoardSkeleton />;

  return (
    <>
      <FadeIn className="hidden gap-3 overflow-x-auto pb-2 md:flex">
        {columns.map((stage) => (
          <LeadsBoardColumn key={stage.key} stage={stage} leads={leadsIn(stage)} {...moving} />
        ))}
      </FadeIn>
      {phoneColumn ? (
        <FadeIn className="space-y-3 md:hidden">
          <Select value={phoneColumn.key} onValueChange={list.setBoardStage}>
            <SelectTrigger className="w-full" aria-label="Stage">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {columns.map((stage) => (
                <SelectItem key={stage.key} value={stage.key}>
                  {stage.label} ({leadsIn(stage).length})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <LeadsBoardColumn key={phoneColumn.key} stage={phoneColumn} leads={leadsIn(phoneColumn)} isFullWidth {...moving} />
        </FadeIn>
      ) : null}
    </>
  );
}
