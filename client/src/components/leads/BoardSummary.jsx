import { Trophy, Wallet } from "lucide-react";

import { StatsCards } from "@/components/shared/StatsCards";
import { BOARD_SUMMARY_GROUPS, LIKELY_TEXT } from "@/constants/crm/leadStages";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { sumDealValues } from "@/utils/crm/leadBoardUtils";
import { formatDealTotals } from "@/utils/crm/leadListFormatUtils";
import { dealTotalsCard, leadsInStages, pipelineTotals, wonThisMonth } from "@/utils/crm/leadSummaryUtils";

// The value of the leads on the board: all open leads, its three parts, and what was won this month
export function BoardSummary({ leads, isLoading }) {
  const { stages } = useCrmConfig();
  const won = wonThisMonth(leads);

  const cards = [
    ...BOARD_SUMMARY_GROUPS.map((group) => {
      const { count, value, weighted } = pipelineTotals(leadsInStages(leads, group.stages), stages);
      const card = dealTotalsCard(value);
      return {
        id: group.label,
        icon: Wallet,
        label: `${group.label} (${count})`,
        ...card,
        description: `${card.description}. Likely ${formatDealTotals(weighted)}`,
        descriptionTooltip: LIKELY_TEXT,
      };
    }),
    { id: "won", icon: Trophy, label: `Won this month (${won.length})`, ...dealTotalsCard(sumDealValues(won)) },
  ];

  return <StatsCards cards={cards} isLoading={isLoading} />;
}
