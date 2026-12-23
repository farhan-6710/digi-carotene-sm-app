import { LeadOwnerField } from "@/components/leads/LeadOwnerField";
import { LeadStageField } from "@/components/leads/LeadStageField";
import { LeadWinProgress } from "@/components/leads/LeadWinProgress";
import { FadeIn } from "@/components/shared/FadeIn";
import { formatDealValue } from "@/utils/crm/leadListFormatUtils";
import { daysInStage } from "@/utils/crm/leadStageUtils";

// The stage and the owner of a lead, which change right here, with its value and win chance
export function LeadDealCard({ lead }) {
  const days = daysInStage(lead.stage_changed_at);
  const value = formatDealValue(lead);

  return (
    <FadeIn as="section" className="space-y-4 raised-card p-4 sm:p-5">
      <h2 className="section-title">Deal</h2>
      <div className="space-y-1.5">
        <p className="text-xs text-muted-foreground">Stage</p>
        <LeadStageField lead={lead} />
        <p className="text-xs text-muted-foreground">
          {days === 0 ? "Since today" : `For ${days} day${days === 1 ? "" : "s"}`}
        </p>
      </div>
      <div className="space-y-1.5">
        <p className="text-xs text-muted-foreground">Owner</p>
        <LeadOwnerField lead={lead} />
      </div>
      <dl className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <dt className="text-xs text-muted-foreground">Value</dt>
          <dd className={value ? "font-semibold" : "text-muted-foreground"}>{value || "Not set"}</dd>
        </div>
        <div className="space-y-1.5">
          <dt className="text-xs text-muted-foreground">Win chance</dt>
          <dd>
            <LeadWinProgress stage={lead.stage} />
          </dd>
        </div>
      </dl>
    </FadeIn>
  );
}
