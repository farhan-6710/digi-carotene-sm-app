import { FollowUpActions } from "@/components/follow-ups/FollowUpActions";
import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { cn } from "@/lib/utils";
import { stopRowClick } from "@/utils/shared/stopRowClick";

// One lead to work on: when, what about, and the buttons to act. ownerName: only in the list of everyone.
// On a phone the buttons get their own line, and next to an owner the note too
export function FollowUpsTableRow({ row, ownerName, gridClass, onOpen }) {
  return (
    <DataTableRow
      to={buildLeadDetailPath(row.leadId)}
      className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", gridClass)}
    >
      <div>
        <span className="block font-semibold [overflow-wrap:anywhere]">{row.lead.name}</span>
        <LeadStageLabel stage={row.lead.stage} />
      </div>
      <div>
        <span className="block">{row.when}</span>
        <span className={cn("block text-xs", row.isLate ? "font-semibold text-destructive" : "text-muted-foreground")}>
          {row.hint}
        </span>
      </div>
      <div className={cn(!row.note && "max-md:hidden!", ownerName && "max-md:order-1! max-md:basis-full!")}>
        {row.note ? (
          <span className="line-clamp-4 md:line-clamp-2" title={row.note}>
            {row.note}
          </span>
        ) : (
          <EmptyCell />
        )}
      </div>
      {ownerName ? <div>{ownerName}</div> : null}
      <div className="max-md:order-last! max-md:basis-full! max-md:before:hidden!" onClick={stopRowClick}>
        <FollowUpActions row={row} onOpen={(form) => onOpen({ form, row })} />
      </div>
    </DataTableRow>
  );
}
