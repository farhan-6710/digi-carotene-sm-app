import { LeadOwnerField } from "@/components/leads/LeadOwnerField";
import { DetailsCard } from "@/components/shared/DetailsCard";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { formatDealValue } from "@/utils/leads/leadFormats";
import { isOpenStage } from "@/utils/leads/leadStageRules";

// Chance of winning the lead, taken from its stage's win % (CRM settings → Pipeline)
function WinChance({ stage }) {
  const { stages } = useCrmSettings();
  const percent = stages.find((item) => item.key === stage)?.probability ?? 0;

  return (
    <span className="flex items-center gap-2" title={`Win chance ${percent}%`}>
      <Progress value={percent} className="h-1.5 min-w-10 flex-1" aria-label="Win chance" />
      <span className="w-9 shrink-0 text-right text-xs font-semibold text-foreground tabular-nums">{percent}%</span>
    </span>
  );
}

// What a lead is worth, its win chance while it is open, and its owner, who changes right here. onEdit: opens the form, where the value is.
// Without it the lead can't be changed
export function LeadDealCard({ lead, onEdit }) {
  const value = formatDealValue(lead);
  const setValueButton = (
    <Button type="button" variant="link" size="inline" onClick={onEdit}>
      Set a value
    </Button>
  );

  return (
    <DetailsCard
      title="Deal"
      details={[
        { label: "Value", value: value || (onEdit ? setValueButton : "Not set") },
        ...(isOpenStage(lead.stage) ? [{ label: "Win chance", value: <WinChance stage={lead.stage} /> }] : []),
        { label: "Owner", value: <LeadOwnerField lead={lead} /> },
      ]}
    />
  );
}
