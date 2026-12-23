import { LeadNextFollowUp } from "@/components/leads/LeadNextFollowUp";
import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { formatDealValue, formatIstDate } from "@/utils/crm/leadListFormatUtils";
import { isLeadWaitingForMe } from "@/utils/crm/leadNextStepUtils";
import { formatPhone } from "@/utils/crm/leadPhoneUtils";

// One cell of the list. showCompany: write the company under the name, because it has no column of its own
export function LeadCell({ lead, column, showCompany }) {
  const { teamMemberId } = useAuth();
  const { picklistLabel } = useCrmConfig();

  switch (column) {
    case "name":
      return (
        <>
          <p className="font-semibold text-foreground md:truncate">{lead.name}</p>
          {showCompany && lead.company && lead.company !== lead.name ? (
            <p className="text-xs font-normal text-muted-foreground md:truncate">{lead.company}</p>
          ) : null}
          {lead.deleted_at ? (
            <p className="text-xs font-normal text-destructive">Deleted {formatIstDate(lead.deleted_at)}</p>
          ) : null}
        </>
      );
    case "stage":
      return <LeadStageLabel stage={lead.stage} needsYou={isLeadWaitingForMe(lead, teamMemberId)} />;
    case "owner":
      return lead.owner ? (
        <span className="flex min-w-0 items-center gap-2">
          <PersonAvatar name={lead.owner.member_name} className="size-6 text-xs" />
          <span className="min-w-0 md:truncate">{lead.owner.member_name}</span>
        </span>
      ) : (
        <span className="text-muted-foreground">Nobody</span>
      );
    case "next_follow_up":
      return <LeadNextFollowUp lead={lead} />;
    case "deal_value":
      return formatDealValue(lead) || <EmptyCell />;
    case "phone":
      return formatPhone(lead.phone) || <EmptyCell />;
    case "last_activity":
      return formatIstDate(lead.last_activity_at) || <EmptyCell />;
    case "created":
      return formatIstDate(lead.created_at);
    case "source":
    case "industry":
      return picklistLabel(column, lead[column]) || <EmptyCell />;
    default:
      return lead[column] || <EmptyCell />;
  }
}
