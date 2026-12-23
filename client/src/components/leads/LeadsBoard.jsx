import { useMemo, useState } from "react";

import { BoardColumn } from "@/components/leads/BoardColumn";
import { FadeIn } from "@/components/shared/FadeIn";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SKELETON_LEADS } from "@/constants/crm/skeletons";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { boardStages, groupLeadsByStage } from "@/utils/crm/leadBoardUtils";

const NO_LEADS = [];

// The leads by stage: all columns next to each other, on a phone one at a time. list: what useLeadListFilters gives
export function LeadsBoard({ leads, isLoading, list, canMove, onMove }) {
  const { stages } = useCrmConfig();
  const [draggingId, setDraggingId] = useState(null);
  const columns = boardStages(stages, list.showClosed);
  const leadsByStage = useMemo(() => groupLeadsByStage(isLoading ? SKELETON_LEADS : leads), [isLoading, leads]);
  const leadsIn = (stage) => leadsByStage.get(stage.key) ?? NO_LEADS;
  // The one column of a phone is in the address, so Back returns to it
  const phoneColumn = columns.find((stage) => stage.key === list.boardStage) ?? columns[0];

  const columnProps = {
    draggingId,
    canMove,
    onDropLead: onMove,
    cardProps: { onMove, onDragStart: setDraggingId, onDragEnd: () => setDraggingId(null) },
  };

  const board = (
    <>
      <FadeIn className="hidden gap-3 overflow-x-auto pb-2 md:flex">
        {columns.map((stage) => (
          <BoardColumn key={stage.key} stage={stage} leads={leadsIn(stage)} {...columnProps} />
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
          <BoardColumn key={phoneColumn.key} stage={phoneColumn} leads={leadsIn(phoneColumn)} isFullWidth {...columnProps} />
        </FadeIn>
      ) : null}
    </>
  );

  return isLoading ? <LoadingSkeleton>{board}</LoadingSkeleton> : board;
}
