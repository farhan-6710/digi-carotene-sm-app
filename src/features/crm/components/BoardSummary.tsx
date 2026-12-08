import { CrmSummaryCard } from "@/features/crm/components/CrmSummaryCard";
import { BOARD_SUMMARY_GROUPS, LEAD_STATUS_STAGES } from "@/features/crm/constants/leadStatusChips";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { BoardSummaryProps } from "@/features/crm/types/summaryComponents";
import { sumExpectedValue } from "@/features/crm/utils/leadBoardUtils";
import { formatInr } from "@/features/crm/utils/leadListFormatUtils";
import { leadsInStages, pipelineTotals, wonThisMonth } from "@/features/crm/utils/leadSummaryUtils";

export function BoardSummary({ leads }: BoardSummaryProps) {
  const { stages } = useCrmConfig();
  const open = pipelineTotals(leadsInStages(leads, LEAD_STATUS_STAGES.active), stages);
  const won = wonThisMonth(leads);

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-foreground">
        Open pipeline {formatInr(open.value)} · weighted {formatInr(open.weighted)}
      </p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {BOARD_SUMMARY_GROUPS.map((group) => {
          const totals = pipelineTotals(leadsInStages(leads, group.stages), stages);
          return (
            <CrmSummaryCard
              key={group.label}
              label={`${group.label} (${totals.count})`}
              value={formatInr(totals.value)}
              hint={`Weighted ${formatInr(totals.weighted)}`}
              progress={totals.value ? (totals.weighted / totals.value) * 100 : 0}
            />
          );
        })}
        <CrmSummaryCard
          label={`Won this month (${won.length})`}
          value={formatInr(sumExpectedValue(won))}
          hint="Monthly value closed"
        />
      </div>
    </div>
  );
}
