import { LeadCell } from "@/components/leads/LeadCell";
import { LeadStarButton } from "@/components/leads/LeadStarButton";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { RowEditButton } from "@/components/shared/RowEditButton";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { cn } from "@/lib/utils";

// One lead in the list, with the chosen columns. Without canSelect it can't be ticked
export function LeadsTableRow({ lead, columns, gridStyle, isSelected, canSelect, onToggle, canEdit, onEdit }) {
  return (
    <DataTableRow to={buildLeadDetailPath(lead.id)} style={gridStyle}>
      <RowCheckbox
        checked={isSelected}
        onCheckedChange={() => onToggle(lead.id)}
        ariaLabel={`Select ${lead.name}`}
        disabled={!canSelect}
      />
      {columns.map((column) => (
        <div key={column} className={cn("min-w-0 truncate", column === "deal_value" && "text-right tabular-nums")}>
          <LeadCell lead={lead} column={column} showCompany={!columns.includes("company")} />
        </div>
      ))}
      <div className="flex justify-end">
        {lead.deleted_at ? null : <LeadStarButton lead={lead} variant="ghost" size="icon-sm" />}
        {canEdit ? <RowEditButton label={`Edit ${lead.name}`} onClick={() => onEdit(lead)} /> : null}
      </div>
    </DataTableRow>
  );
}
