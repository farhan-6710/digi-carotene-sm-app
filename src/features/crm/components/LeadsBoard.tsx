import { useMemo, useState } from "react";

import { LeadBoardColumn } from "@/features/crm/components/LeadBoardColumn";
import { SKELETON_LEADS } from "@/features/crm/constants/skeletons";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadsBoardProps } from "@/features/crm/types/boardImportComponents";
import type { LeadStage } from "@/features/crm/types/types";
import { boardStages, groupLeadsByStage } from "@/features/crm/utils/leadBoardUtils";
import { Phantom } from "@/shared/components/Phantom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Switch } from "@/shared/ui/switch";

/** Kanban (spec E1-S2). Desktop: all columns side by side. Mobile: stage picker + one column. */
export function LeadsBoard({ leads, isLoading, showClosed, onShowClosedChange, canDrag, onMove }: LeadsBoardProps) {
  const { stages } = useCrmConfig();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [mobileStage, setMobileStage] = useState<LeadStage | null>(null);
  const columns = useMemo(() => boardStages(stages, showClosed), [stages, showClosed]);
  const grouped = useMemo(() => groupLeadsByStage(isLoading ? SKELETON_LEADS : leads), [isLoading, leads]);
  const mobileColumn = columns.find((column) => column.key === mobileStage) ?? columns[0];

  const columnProps = {
    canDrag,
    draggingId,
    onDragStart: setDraggingId,
    onDragEnd: () => setDraggingId(null),
    onDropLead: (leadId: string, stage: LeadStage) => {
      setDraggingId(null);
      onMove(leadId, stage);
    },
  };

  const board = (
    <>
      <div className="hidden gap-3 overflow-x-auto pb-2 md:flex">
        {columns.map((stage) => (
          <LeadBoardColumn key={stage.key} stage={stage} leads={grouped.get(stage.key) ?? []} {...columnProps} />
        ))}
      </div>

      {mobileColumn ? (
        <div className="space-y-3 md:hidden">
          <Select value={mobileColumn.key} onValueChange={(value) => setMobileStage(value as LeadStage)}>
            <SelectTrigger className="h-11 w-full rounded-xl" aria-label="Stage">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {columns.map((stage) => (
                <SelectItem key={stage.key} value={stage.key}>
                  {stage.label} ({grouped.get(stage.key)?.length ?? 0})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <LeadBoardColumn
            key={mobileColumn.key}
            stage={mobileColumn}
            leads={grouped.get(mobileColumn.key) ?? []}
            {...columnProps}
            canDrag={canDrag}
            fullWidth
            stageOptions={columns}
            onStageChange={onMove}
          />
        </div>
      ) : null}
    </>
  );

  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <Switch checked={showClosed} onCheckedChange={onShowClosedChange} />
        Show closed (Lost, Junk)
      </label>

      {isLoading ? <Phantom>{board}</Phantom> : board}
    </div>
  );
}
