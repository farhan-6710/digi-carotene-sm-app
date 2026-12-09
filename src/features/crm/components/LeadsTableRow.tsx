import type { ReactNode } from "react";

import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadsTableRowProps } from "@/features/crm/types/listComponents";
import type { Lead } from "@/features/crm/types/types";
import type { LeadColumnId } from "@/features/crm/types/leadListTypes";
import { formatDealValue, formatIstDate, formatIstDateTime, isPastDue } from "@/features/crm/utils/leadListFormatUtils";
import { formatPhone } from "@/features/crm/utils/leadPhoneUtils";
import { isClosedStage } from "@/features/crm/utils/leadStageUtils";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { MemberInitialsAvatar } from "@/shared/components/MemberInitialsAvatar";
import { cn } from "@/shared/lib/utils";
import { EmptyDash } from "@/shared/components/EmptyDash";
import { DirectoryRowEditButton } from "@/shared/components/DirectoryRowEditButton";

function muted(value: string | null | undefined): ReactNode {
  return value ? value : <EmptyDash />;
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
          <div className="flex min-w-0 items-center gap-3">
            <MemberInitialsAvatar name={row.name} className="bg-muted text-muted-foreground" />
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{row.name}</p>
              {row.company && row.company !== row.name && !columns.includes("company") ? (
                <p className="truncate text-xs text-muted-foreground">{row.company}</p>
              ) : null}
              {showDeleted ? <p className="text-xs text-destructive">Deleted {formatIstDate(row.deleted_at)}</p> : null}
            </div>
          </div>
        );
      case "company": return muted(row.company);
      case "website": return muted(row.website);
      case "deal_value": return muted(formatDealValue(row));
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
      case "created": return formatIstDate(row.created_at);
    }
  };

  return (
    <DirectoryTableRow to={buildLeadDetailPath(lead.id)} className="px-4 py-3 sm:px-5">
      <div className="grid items-center gap-4 text-sm text-foreground/80" style={gridStyle}>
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
            <DirectoryRowEditButton label="Edit lead" onClick={() => onEdit(lead)} />
          ) : null}
        </div>
      </div>
    </DirectoryTableRow>
  );
}
