import { LeadCell } from "@/components/leads/LeadCell";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { RowEditButton } from "@/components/shared/RowEditButton";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";

// One lead in the list, with the chosen columns
export function LeadsTableRow({ lead, columns, gridStyle, isSelected, onToggle, canEdit, onEdit }) {
  return (
    <DataTableRow to={buildLeadDetailPath(lead.id)} className="px-4 py-3 sm:px-5">
      <div className="grid items-center gap-4 text-sm" style={gridStyle}>
        <RowCheckbox checked={isSelected} onCheckedChange={() => onToggle(lead.id)} ariaLabel={`Select ${lead.name}`} />
        {columns.map((column) => (
          <div key={column} className="min-w-0 truncate">
            <LeadCell lead={lead} column={column} showCompany={!columns.includes("company")} />
          </div>
        ))}
        <div className="flex justify-end">
          {canEdit ? <RowEditButton label={`Edit ${lead.name}`} onClick={() => onEdit(lead)} /> : null}
        </div>
      </div>
    </DataTableRow>
  );
}
