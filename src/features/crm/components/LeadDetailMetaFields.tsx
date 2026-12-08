import { LeadFollowUpField } from "@/features/crm/components/LeadFollowUpField";
import { LeadMetaCell } from "@/features/crm/components/LeadMetaCell";
import { LeadOwnerField } from "@/features/crm/components/LeadOwnerField";
import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { LeadWinProgress } from "@/features/crm/components/LeadWinProgress";
import { LEAD_FIELD_SELECT_CLASS } from "@/features/crm/constants/leadList";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadDetailMetaFieldsProps } from "@/features/crm/types/leadDetailComponents";
import type { LeadStage } from "@/features/crm/types/types";
import { formatInr } from "@/features/crm/utils/leadListFormatUtils";
import { daysInStage } from "@/features/crm/utils/leadStageUtils";
import { cn } from "@/shared/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Key-facts strip: stage, win chance, value, owner, next follow-up. Hairline dividers come from gap-px. */
export function LeadDetailMetaFields({
  lead,
  canReassign,
  converted,
  ownerOptions,
  onStage,
  onOwner,
  onEditFollowUp,
}: LeadDetailMetaFieldsProps) {
  const { stages } = useCrmConfig();
  const days = daysInStage(lead.stage_changed_at);
  const value = formatInr(lead.expected_value_monthly);

  return (
    <div className="grid grid-cols-2 gap-px border-t border-border bg-border lg:grid-cols-5">
      <LeadMetaCell label="Stage" hint={`${days} ${days === 1 ? "day" : "days"} in stage`}>
        {converted ? (
          <div className="flex h-8 items-center">
            <LeadStageBadge stage={lead.stage} />
          </div>
        ) : (
          <Select value={lead.stage} onValueChange={(next) => onStage(next as LeadStage)}>
            <SelectTrigger className={cn(LEAD_FIELD_SELECT_CLASS, "min-w-0")} aria-label="Stage">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {stages.map((stage) => (
                <SelectItem key={stage.key} value={stage.key}>{stage.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </LeadMetaCell>

      <LeadMetaCell label="Win chance">
        <LeadWinProgress stage={lead.stage} className="h-8" />
      </LeadMetaCell>

      <LeadMetaCell label="Monthly value">
        <p className={cn("flex h-8 items-center text-sm", value ? "font-semibold text-foreground" : "text-muted-foreground")}>
          {value || "Not set"}
        </p>
      </LeadMetaCell>

      <LeadMetaCell label="Owner">
        <LeadOwnerField lead={lead} editable={canReassign && !converted} ownerOptions={ownerOptions} onOwner={onOwner} />
      </LeadMetaCell>

      <LeadMetaCell label="Next follow-up" className="col-span-2 lg:col-span-1">
        <LeadFollowUpField lead={lead} onEditFollowUp={onEditFollowUp} />
      </LeadMetaCell>
    </div>
  );
}
