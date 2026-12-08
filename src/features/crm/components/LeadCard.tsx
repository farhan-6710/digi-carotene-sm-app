import { CalendarClock } from "lucide-react";
import { useNavigate } from "react-router";

import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { LeadWinProgress } from "@/features/crm/components/LeadWinProgress";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadCardProps } from "@/features/crm/types/listComponents";
import type { LeadStage } from "@/features/crm/types/types";
import { formatIstDate, formatIstDateTime, isPastDue } from "@/features/crm/utils/leadListFormatUtils";
import { daysInStage, isClosedStage } from "@/features/crm/utils/leadStageUtils";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { MemberInitialsAvatar } from "@/shared/components/MemberInitialsAvatar";
import { cn } from "@/shared/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Lead summary card for the board and the mobile list. */
export function LeadCard({
  lead,
  selectable = false,
  selected = false,
  onToggle,
  draggable = false,
  onDragStart,
  onDragEnd,
  showDeleted = false,
  showStage = false,
  stageOptions,
  onStageChange,
}: LeadCardProps) {
  const navigate = useNavigate();
  const { picklistLabel } = useCrmConfig();
  const overdue = !isClosedStage(lead.stage) && isPastDue(lead.next_follow_up_at);
  const days = daysInStage(lead.stage_changed_at);
  const canPickStage = Boolean(stageOptions?.length && onStageChange);

  return (
    <div
      role="link"
      tabIndex={0}
      draggable={draggable}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", lead.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart?.(lead.id);
      }}
      onDragEnd={onDragEnd}
      onClick={() => navigate(buildLeadDetailPath(lead.id))}
      onKeyDown={(event) => event.key === "Enter" && navigate(buildLeadDetailPath(lead.id))}
      className={cn(
        "space-y-2 rounded-xl border border-border bg-card p-3 text-left shadow-sm transition-colors hover:bg-muted/60",
        draggable && "cursor-grab active:cursor-grabbing",
        selected && "border-primary",
      )}
    >
      <div className="flex items-start gap-2">
        {selectable && onToggle ? (
          <div className="pt-0.5" onClick={(event) => event.stopPropagation()}>
            <DirectoryBulkCheckbox checked={selected} onCheckedChange={() => onToggle(lead.id)} ariaLabel={`Select ${lead.name}`} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{lead.name}</p>
          {lead.company ? <p className="truncate text-xs text-muted-foreground">{lead.company}</p> : null}
        </div>
        {lead.owner ? <MemberInitialsAvatar name={lead.owner.member_name} className="size-7 text-[10px]" /> : null}
      </div>

      {canPickStage ? (
        <div onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
          <Select
            value={lead.stage}
            onValueChange={(value) => onStageChange?.(value as LeadStage)}
          >
            <SelectTrigger className="h-8 w-full" aria-label="Move to stage">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[90]">
              {stageOptions?.map((stage) => (
                <SelectItem key={stage.key} value={stage.key}>
                  {stage.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : showStage ? (
        <LeadStageBadge stage={lead.stage} />
      ) : null}

      <LeadWinProgress stage={lead.stage} />

      {lead.service_interest.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {lead.service_interest.map((key) => (
            <span key={key} className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
              {picklistLabel("service", key)}
            </span>
          ))}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className={cn("inline-flex items-center gap-1", overdue && "font-semibold text-destructive")}>
          <CalendarClock className="size-3.5" aria-hidden="true" />
          {showDeleted
            ? `Deleted ${formatIstDate(lead.deleted_at)}`
            : lead.next_follow_up_at
              ? formatIstDateTime(lead.next_follow_up_at)
              : "No next step"}
        </span>
        <span title="Days in stage">{days}d</span>
      </div>
    </div>
  );
}
