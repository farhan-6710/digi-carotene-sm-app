import { CrmSummaryCard } from "@/features/crm/components/CrmSummaryCard";
import { BOARD_SUMMARY_GROUPS, LEAD_STATUS_STAGES } from "@/features/crm/constants/leadStatusChips";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { BoardSummaryProps } from "@/features/crm/types/summaryComponents";
import { sumDealValues } from "@/features/crm/utils/leadBoardUtils";
import { formatDealTotals } from "@/features/crm/utils/leadListFormatUtils";
import { leadsInStages, pipelineTotals, weightedPercent, wonThisMonth } from "@/features/crm/utils/leadSummaryUtils";

export function BoardSummary({ leads }: BoardSummaryProps) {
  const { stages } = useCrmConfig();
  const open = pipelineTotals(leadsInStages(leads, LEAD_STATUS_STAGES.active), stages);
  const won = wonThisMonth(leads);

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-foreground">
        Open pipeline {formatDealTotals(open.value)} · weighted {formatDealTotals(open.weighted)}
      </p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {BOARD_SUMMARY_GROUPS.map((group) => {
          const totals = pipelineTotals(leadsInStages(leads, group.stages), stages);
          return (
            <CrmSummaryCard
              key={group.label}
              label={`${group.label} (${totals.count})`}
              value={formatDealTotals(totals.value)}
              hint={`Weighted ${formatDealTotals(totals.weighted)}`}
              progress={weightedPercent(totals.value, totals.weighted)}
            />
          );
        })}
        <CrmSummaryCard
          label={`Won this month (${won.length})`}
          value={formatDealTotals(sumDealValues(won))}
          hint="Deal value closed"
        />
      </div>
    </div>
  );
}
