import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { LEAD_STATUS_STAGES } from "@/constants/crm/leadStatusChips";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { formatDealTotals } from "@/utils/crm/leadListFormatUtils";
import { leadsInStages, pipelineTotals, statusChipFor, wonThisMonth } from "@/utils/crm/leadSummaryUtils";
import { STAT_CARD_HOVER_CLASS } from "@/constants/shared/statCard";
import { cn } from "@/lib/utils";

// The number of leads by status, which also filters the list, and the value of the open pipeline.
// They count every lead, whatever the filters say
export function LeadStatusCounts({ leads, isLoading, selectedStages, onStagesChange }) {
  const { stages } = useCrmConfig();
  const active = statusChipFor(selectedStages);
  const open = leadsInStages(leads, LEAD_STATUS_STAGES.active);
  const pipeline = pipelineTotals(open, stages);
  const cells = [
    { status: "all", label: "All leads", value: String(leads.length), hint: "Everything in the CRM" },
    { status: "active", label: "Active", value: String(open.length), hint: `${leadsInStages(leads, ["new"]).length} new, not contacted` },
    { status: "won", label: "Won", value: String(leadsInStages(leads, ["won"]).length), hint: `${wonThisMonth(leads).length} this month` },
    {
      status: "lost",
      label: "Lost & junk",
      value: String(leadsInStages(leads, LEAD_STATUS_STAGES.lost).length),
      hint: `${leadsInStages(leads, ["lost"]).length} lost · ${leadsInStages(leads, ["junk"]).length} junk`,
    },
    { label: "Open pipeline", value: formatDealTotals(pipeline.value), hint: `${formatDealTotals(pipeline.weighted)} weighted` },
  ];

  const counts = (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border shadow-xs lg:grid-cols-5">
      {cells.map((cell, index) => {
        const isActive = Boolean(cell.status) && cell.status === active;
        const body = (
          <>
            <span className={cn("block text-xs font-medium", isActive ? "text-primary" : "text-muted-foreground")}>{cell.label}</span>
            <span className="mt-1 block text-2xl font-semibold tracking-tight text-foreground tabular-nums">{cell.value}</span>
            <span className="mt-0.5 block truncate text-xs text-muted-foreground">{cell.hint}</span>
          </>
        );
        const className = cn(
          "bg-card px-4 py-3 text-left last:col-span-2 last:rounded-b-xl lg:last:col-span-1 lg:last:rounded-bl-none lg:last:rounded-tr-xl",
          // Corner cells match the wrapper's radius so the hover ring isn't clipped.
          index === 0 && "rounded-tl-xl lg:rounded-bl-xl",
          index === 1 && "rounded-tr-xl lg:rounded-tr-none",
          isActive && "bg-muted shadow-[inset_0_-2px_0_0_var(--color-primary)]",
        );
        const status = cell.status;
        return status ? (
          <button
            key={cell.label}
            type="button"
            aria-pressed={isActive}
            onClick={() => onStagesChange(LEAD_STATUS_STAGES[status])}
            className={cn(className, "cursor-pointer", STAT_CARD_HOVER_CLASS)}
          >
            {body}
          </button>
        ) : (
          <div key={cell.label} className={className}>{body}</div>
        );
      })}
    </div>
  );

  return isLoading ? <LoadingSkeleton>{counts}</LoadingSkeleton> : counts;
}
