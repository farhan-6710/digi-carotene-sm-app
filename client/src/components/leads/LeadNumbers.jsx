import { CalendarClock, Trophy, Users, Wallet } from "lucide-react";

import { StatsCards } from "@/components/shared/StatsCards";
import { LEAD_STATUS_STAGES, LIKELY_TEXT } from "@/constants/crm/leadStages";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { filterLeads } from "@/utils/crm/leadListFilterUtils";
import { formatDealTotals } from "@/utils/crm/leadListFormatUtils";
import { isLeadLate } from "@/utils/crm/leadNextStepUtils";
import { dealTotalsCard, leadsInStages, pipelineTotals, stageGroupOf, wonThisMonth } from "@/utils/crm/leadSummaryUtils";

// What the number cards choose. A click on one replaces the others
const NO_CHOICE = { stages: [], followUp: "all", moved: "all" };

// The headline numbers of the leads. A click filters the list, a second click shows everything again.
// They count the leads that match the other filters. list: what useLeadListFilters gives
export function LeadNumbers({ leads, list, isLoading }) {
  const { teamMemberId } = useAuth();
  const { stages } = useCrmConfig();
  const matching = filterLeads(leads, { ...list.filters, ...NO_CHOICE }, teamMemberId);
  const open = leadsInStages(matching, LEAD_STATUS_STAGES.active);
  const openTotals = pipelineTotals(open, stages);
  const valueCard = dealTotalsCard(openTotals.value);

  const activeId = list.filters.followUp === "overdue" ? "late" : stageGroupOf(list.filters.stages);
  const linkTo = (id, choice) => list.linkWith({ ...NO_CHOICE, ...(id === activeId ? {} : choice) });
  const card = (id, choice) => ({ id, href: linkTo(id, choice), isActive: id === activeId });

  const cards = [
    {
      ...card("active", { stages: LEAD_STATUS_STAGES.active }),
      icon: Users,
      label: "Open leads",
      value: open.length,
      description: `${leadsInStages(open, ["new"]).length} not contacted yet`,
    },
    {
      ...card("late", { followUp: "overdue" }),
      icon: CalendarClock,
      label: "Late follow-ups",
      value: open.filter(isLeadLate).length,
      description: "The next step is past due",
    },
    {
      ...card("won", { stages: LEAD_STATUS_STAGES.won }),
      icon: Trophy,
      label: "Won",
      value: leadsInStages(matching, LEAD_STATUS_STAGES.won).length,
      description: `${wonThisMonth(matching).length} this month`,
    },
    {
      id: "value",
      icon: Wallet,
      label: "Value of open leads",
      ...valueCard,
      description: `${valueCard.description}. Likely ${formatDealTotals(openTotals.weighted)}`,
      descriptionTooltip: LIKELY_TEXT,
    },
  ];

  return <StatsCards cards={cards} isLoading={isLoading} />;
}
