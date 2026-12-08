import { CrmSummaryCard } from "@/features/crm/components/CrmSummaryCard";
import { LEAD_STATUS_STAGES } from "@/features/crm/constants/leadStatusChips";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadStatusChip, LeadsSummaryCardsProps } from "@/features/crm/types/summaryComponents";
import type { LeadStage } from "@/features/crm/types/types";
import { leadsInStages, wonThisMonth } from "@/features/crm/utils/leadSummaryUtils";

const CHANNELS = [
  { key: "inbound", label: "Inbound" },
  { key: "outbound", label: "Outbound" },
  { key: "referral", label: "Referral" },
];

export function LeadsSummaryCards({ leads, onSelect }: LeadsSummaryCardsProps) {
  const { stageLabel, picklists } = useCrmConfig();
  const fresh = leadsInStages(leads, ["new"]);
  const open = leadsInStages(leads, LEAD_STATUS_STAGES.active.filter((stage) => stage !== "new"));
  const channelOf = new Map(
    picklists.filter((item) => item.type === "source").map((item) => [item.key, item.category]),
  );
  const channelFor = (lead: (typeof leads)[number]) => channelOf.get(lead.source ?? "");
  const selects = (status: LeadStatusChip) => (onSelect ? () => onSelect(status) : undefined);
  const byStage = (list: typeof leads, stages: LeadStage[]) =>
    stages.map((stage) => ({ label: stageLabel(stage), value: leadsInStages(list, [stage]).length }));

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      <CrmSummaryCard label="All leads" value={leads.length} onClick={selects("all")} />
      <CrmSummaryCard
        label="New"
        value={fresh.length}
        rows={[
          ...CHANNELS.map(({ key, label }) => ({ label, value: fresh.filter((lead) => channelFor(lead) === key).length })),
          {
            label: "Other / not set",
            value: fresh.filter((lead) => !CHANNELS.some(({ key }) => channelFor(lead) === key)).length,
          },
        ]}
      />
      <CrmSummaryCard
        label="In progress"
        value={open.length}
        rows={byStage(open, LEAD_STATUS_STAGES.active.filter((stage) => stage !== "new"))}
        onClick={selects("active")}
      />
      <CrmSummaryCard
        label="Won"
        value={leadsInStages(leads, ["won"]).length}
        rows={[{ label: "This month", value: wonThisMonth(leads).length }]}
        onClick={selects("won")}
      />
      <CrmSummaryCard
        label="Lost & junk"
        value={leadsInStages(leads, LEAD_STATUS_STAGES.lost).length}
        rows={byStage(leads, LEAD_STATUS_STAGES.lost)}
        onClick={selects("lost")}
      />
    </div>
  );
}
