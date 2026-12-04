import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import { daysInStage } from "@/features/crm/utils/leadStageUtils";
import { formatIstDateTime, isPastDue } from "@/features/crm/utils/leadListFormatUtils";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

const FIELD_SELECT = "h-8 w-full min-w-40 rounded-lg";
const UNASSIGNED = "unassigned";

function FieldLabel({ children }: { children: string }) {
  return (
    <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
      {children}
    </span>
  );
}

/** Stage, owner, follow-up, and days-in-stage for the lead detail header. */
export function LeadDetailMetaFields({
  lead,
  canReassign,
  converted,
  ownerOptions,
  onStage,
  onOwner,
  onEditFollowUp,
}: {
  lead: Lead;
  canReassign: boolean;
  converted: boolean;
  ownerOptions: { value: string; label: string }[];
  onStage: (stage: LeadStage) => void;
  onOwner: (ownerId: string) => void;
  onEditFollowUp?: () => void;
}) {
  const { stages } = useCrmConfig();
  const ownerChoices =
    lead.owner_id && !ownerOptions.some((option) => option.value === lead.owner_id)
      ? [{ value: lead.owner_id, label: lead.owner?.member_name ?? "Owner" }, ...ownerOptions]
      : ownerOptions;
  const followUpOverdue = isPastDue(lead.next_follow_up_at);

  return (
    <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-1.5">
        <FieldLabel>Stage</FieldLabel>
        {converted ? (
          <div className="flex h-8 items-center">
            <LeadStageBadge stage={lead.stage} />
          </div>
        ) : (
          <Select value={lead.stage} onValueChange={(value) => onStage(value as LeadStage)}>
            <SelectTrigger className={FIELD_SELECT} aria-label="Stage">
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
        <FieldLabel>Owner</FieldLabel>
        {canReassign && !converted ? (
          <Select
            value={lead.owner_id ?? UNASSIGNED}
            onValueChange={(ownerId) => {
              if (ownerId !== UNASSIGNED) onOwner(ownerId);
            }}
          >
            <SelectTrigger className={FIELD_SELECT} aria-label="Owner">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {lead.owner_id ? null : <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>}
              {ownerChoices
                .filter((option) => option.value)
                .map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
            </SelectContent>
          </Select>
        ) : (
          <p className="flex h-8 items-center text-sm">{lead.owner?.member_name ?? "Unassigned"}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <FieldLabel>Next follow-up</FieldLabel>
        {onEditFollowUp ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(
              "h-8 w-full justify-start px-3 font-normal",
              followUpOverdue && "border-destructive/40 text-destructive",
            )}
            onClick={onEditFollowUp}
          >
            {lead.next_follow_up_at ? formatIstDateTime(lead.next_follow_up_at) : "Set follow-up"}
          </Button>
        ) : (
          <p className={cn("flex h-8 items-center text-sm", followUpOverdue ? "font-medium text-destructive" : "text-foreground")}>
            {lead.next_follow_up_at ? formatIstDateTime(lead.next_follow_up_at) : "Not set"}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <FieldLabel>Days in stage</FieldLabel>
        <p className="flex h-8 items-center text-sm text-foreground">
          {daysInStage(lead.stage_changed_at)}
        </p>
      </div>
    </div>
  );
}
