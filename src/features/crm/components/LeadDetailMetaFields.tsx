import { LeadFieldLabel } from "@/features/crm/components/LeadFieldLabel";
import { LeadFollowUpField } from "@/features/crm/components/LeadFollowUpField";
import { LeadOwnerField } from "@/features/crm/components/LeadOwnerField";
import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { LeadWinProgress } from "@/features/crm/components/LeadWinProgress";
import { LEAD_FIELD_SELECT_CLASS } from "@/features/crm/constants/leadList";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadDetailMetaFieldsProps } from "@/features/crm/types/leadDetailComponents";
import type { LeadStage } from "@/features/crm/types/types";
import { daysInStage } from "@/features/crm/utils/leadStageUtils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Stage, win chance, owner, follow-up, and days-in-stage for the lead detail header. */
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

  return (
    <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-5">
      <div className="space-y-1.5">
        <LeadFieldLabel>Stage</LeadFieldLabel>
        {converted ? (
          <div className="flex h-8 items-center">
            <LeadStageBadge stage={lead.stage} />
          </div>
        ) : (
          <Select value={lead.stage} onValueChange={(value) => onStage(value as LeadStage)}>
            <SelectTrigger className={LEAD_FIELD_SELECT_CLASS} aria-label="Stage">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {stages.map((stage) => (
                <SelectItem key={stage.key} value={stage.key}>{stage.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="space-y-1.5">
        <LeadFieldLabel>Win chance</LeadFieldLabel>
        <LeadWinProgress stage={lead.stage} className="h-8" />
      </div>

      <LeadOwnerField lead={lead} editable={canReassign && !converted} ownerOptions={ownerOptions} onOwner={onOwner} />
      <LeadFollowUpField lead={lead} onEditFollowUp={onEditFollowUp} />

      <div className="space-y-1.5">
        <LeadFieldLabel>Days in stage</LeadFieldLabel>
        <p className="flex h-8 items-center text-sm text-foreground">{daysInStage(lead.stage_changed_at)}</p>
      </div>
    </div>
  );
}
