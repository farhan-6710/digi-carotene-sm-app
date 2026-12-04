import { Pencil } from "lucide-react";
import type { ReactNode } from "react";

import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadsTableRowProps } from "@/features/crm/types/components";
import type { Lead, LeadColumnId } from "@/features/crm/types/types";
import { formatIstDate, formatIstDateTime, isPastDue } from "@/features/crm/utils/leadListFormatUtils";
import { formatPhone } from "@/features/crm/utils/leadPhoneUtils";
import { isClosedStage } from "@/features/crm/utils/leadStageUtils";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { MemberInitialsAvatar } from "@/shared/components/MemberInitialsAvatar";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { stopDirectoryRowNav } from "@/shared/utils/directoryTableRow";

function muted(value: string | null | undefined): ReactNode {
  return value ? value : <span className="text-muted-foreground/50">—</span>;
}

export function LeadsTableRow({
  lead,
  columns,
  gridStyle,
  selectable,
  selected,
  onToggle,
  canEdit,
  onEdit,
  showDeleted,
}: LeadsTableRowProps) {
  const { picklistLabel } = useCrmConfig();

  const cell = (column: LeadColumnId, row: Lead): ReactNode => {
    switch (column) {
      case "name":
        return (
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{row.name}</p>
            {showDeleted ? <p className="text-xs text-destructive">Deleted {formatIstDate(row.deleted_at)}</p> : null}
          </div>
        );
      case "company": return muted(row.company);
      case "phone": return muted(formatPhone(row.phone));
      case "email": return muted(row.email);
      case "stage": return <LeadStageBadge stage={row.stage} />;
      case "owner":
        return row.owner ? (
          <span className="flex min-w-0 items-center gap-2">
            <MemberInitialsAvatar name={row.owner.member_name} className="size-6 text-[10px]" />
            <span className="truncate">{row.owner.member_name}</span>
          </span>
        ) : muted(null);
      case "next_follow_up": {
        const overdue = !isClosedStage(row.stage) && isPastDue(row.next_follow_up_at);
        return row.next_follow_up_at ? (
          <span className={cn(overdue && "font-semibold text-destructive")}>{formatIstDateTime(row.next_follow_up_at)}</span>
        ) : muted(isClosedStage(row.stage) ? null : "No next step");
      }
      case "last_activity": return muted(formatIstDate(row.last_activity_at));
      case "source": return muted(picklistLabel("source", row.source));
      case "industry": return muted(picklistLabel("industry", row.industry));
      case "score": return muted(row.lead_score === null ? null : String(row.lead_score));
      case "created": return formatIstDate(row.created_at);
    }
  };

  return (
    <DirectoryTableRow to={buildLeadDetailPath(lead.id)} className="px-6 py-3">
      <div className="grid items-center gap-4 text-sm text-muted-foreground" style={gridStyle}>
        {selectable ? (
          <DirectoryBulkCheckbox checked={selected} onCheckedChange={() => onToggle(lead.id)} ariaLabel={`Select ${lead.name}`} />
        ) : null}
        {columns.map((column) => (
          <div key={column} className="min-w-0 truncate">
            {cell(column, lead)}
          </div>
        ))}
        <div className="flex justify-end">
          {canEdit && !showDeleted ? (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
              onClick={(event) => {
                stopDirectoryRowNav(event);
                onEdit(lead);
              }}
            >
              <Pencil className="size-3.5" />
              <span className="sr-only">Edit lead</span>
            </Button>
          ) : null}
        </div>
      </div>
    </DirectoryTableRow>
  );
}
