import { useNavigate } from "react-router";

import { LeadsBoardMoveMenu } from "@/components/leads/LeadsBoardMoveMenu";
import { LeadNextFollowUp } from "@/components/leads/LeadNextFollowUp";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { cn } from "@/lib/utils";
import { formatDealValue } from "@/utils/leads/leadFormats";
import { daysInStage } from "@/utils/leads/leadStageRules";

function getTimeInStage(days) {
  if (days === 0) return "New here today";
  if (days === 1) return "1 day here";
  return `${days} days here`;
}

// One lead on the board. It opens its page, and moves by dragging or with its Move button
export function LeadsBoardCard({ lead, canMove, onMove, onDraggingChange }) {
  const navigate = useNavigate();
  const open = () => navigate(buildLeadDetailPath(lead.id));
  const dealValue = formatDealValue(lead);

  return (
    <div
      role="link"
      tabIndex={0}
      draggable={canMove}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", lead.id);
        event.dataTransfer.effectAllowed = "move";
        onDraggingChange(true);
      }}
      onDragEnd={() => onDraggingChange(false)}
      onClick={open}
      onKeyDown={(event) => event.key === "Enter" && event.target === event.currentTarget && open()}
      className={cn(
        "space-y-3 raised-card rounded-lg p-3 transition-colors hover:border-primary",
        canMove && "md:cursor-grab md:active:cursor-grabbing",
      )}
    >
      <div>
        <p className="font-semibold [overflow-wrap:anywhere]">{lead.name}</p>
        {lead.company ? <p className="text-xs text-muted-foreground md:truncate">{lead.company}</p> : null}
      </div>
      <div className="space-y-0.5 text-xs">
        {dealValue ? <p>{dealValue}</p> : null}
        <p>
          <LeadNextFollowUp lead={lead} />
        </p>
      </div>
      <div className="flex min-h-8.5 items-center gap-2">
        {lead.owner ? (
          <span title={lead.owner.member_name}>
            <PersonAvatar name={lead.owner.member_name} className="size-6 text-xs" />
          </span>
        ) : null}
        <span className="min-w-0 flex-1 text-xs text-muted-foreground">
          {getTimeInStage(daysInStage(lead.stage_changed_at))}
        </span>
        {canMove ? <LeadsBoardMoveMenu lead={lead} onMove={(stage) => onMove(lead.id, stage)} /> : null}
      </div>
    </div>
  );
}
