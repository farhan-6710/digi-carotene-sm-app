import { LeadFollowUpField } from "@/components/leads/LeadFollowUpField";
import { LeadMetaCell } from "@/components/leads/LeadMetaCell";
import { LeadOwnerField } from "@/components/leads/LeadOwnerField";
import { LeadStageField } from "@/components/leads/LeadStageField";
import { LeadWinProgress } from "@/components/leads/LeadWinProgress";
import { formatDealValue } from "@/utils/crm/leadListFormatUtils";
import { daysInStage } from "@/utils/crm/leadStageUtils";
import { cn } from "@/lib/utils";

// The facts that change most, in one row: stage, win chance, value, owner and next follow-up
export function LeadDetailMetaFields({ lead, onEditFollowUp }) {
  const days = daysInStage(lead.stage_changed_at);
  const value = formatDealValue(lead);

  return (
    <div className="grid grid-cols-2 gap-px border-t border-border bg-border lg:grid-cols-5">
      <LeadMetaCell label="Stage" hint={`${days} ${days === 1 ? "day" : "days"} in stage`}>
        <LeadStageField lead={lead} />
      </LeadMetaCell>

      <LeadMetaCell label="Win chance">
        <LeadWinProgress stage={lead.stage} className="h-8" />
      </LeadMetaCell>

      <LeadMetaCell label="Deal value">
        <p className={cn("flex h-8 items-center text-sm", value ? "font-semibold text-foreground" : "text-muted-foreground")}>
          {value || "Not set"}
        </p>
      </LeadMetaCell>

      <LeadMetaCell label="Owner">
        <LeadOwnerField lead={lead} />
      </LeadMetaCell>

      <LeadMetaCell label="Next follow-up" className="col-span-2 lg:col-span-1">
        <LeadFollowUpField lead={lead} onEditFollowUp={onEditFollowUp} />
      </LeadMetaCell>
    </div>
  );
}
