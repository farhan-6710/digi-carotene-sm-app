import { CrmSummaryCard } from "@/components/crm/CrmSummaryCard";
import { BOARD_SUMMARY_GROUPS, LEAD_STATUS_STAGES } from "@/constants/crm/leadStatusChips";
import { useCrmConfig } from "@/providers/crmConfigContext";
import { sumDealValues } from "@/utils/crm/leadBoardUtils";
import { formatDealTotals } from "@/utils/crm/leadListFormatUtils";
import { leadsInStages, pipelineTotals, weightedPercent, wonThisMonth } from "@/utils/crm/leadSummaryUtils";

export function BoardSummary({ leads }) {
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
