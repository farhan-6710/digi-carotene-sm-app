import { LeadOwnerField } from "@/components/leads/LeadOwnerField";
import { LeadWinProgress } from "@/components/leads/LeadWinProgress";
import { DetailsCard } from "@/components/shared/DetailsCard";
import { Button } from "@/components/ui/button";
import { formatDealValue } from "@/utils/crm/leadListFormatUtils";
import { isOpenStage } from "@/utils/crm/leadStageUtils";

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
        ...(isOpenStage(lead.stage) ? [{ label: "Win chance", value: <LeadWinProgress stage={lead.stage} /> }] : []),
        { label: "Owner", value: <LeadOwnerField lead={lead} /> },
      ]}
    />
  );
}
