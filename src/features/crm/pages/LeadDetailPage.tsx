import { useParams } from "react-router";

import { LeadComposer } from "@/features/crm/components/LeadComposer";
import { LeadDetailDialogs } from "@/features/crm/components/LeadDetailDialogs";
import { LeadDetailHeader } from "@/features/crm/components/LeadDetailHeader";
import { LeadTimeline } from "@/features/crm/components/LeadTimeline";
import { LEADS_MANAGEMENT_PATH } from "@/features/crm/constants/routes";
import { useLeadDetailPage } from "@/features/crm/hooks/useLeadDetailPage";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { usePermissions } from "@/shared/hooks/usePermissions";

export function LeadDetailPage() {
  const { leadId = "" } = useParams();
  const { canCrm } = usePermissions();
  const page = useLeadDetailPage(leadId);
  const { lead, detail, members, converted, setDialog } = page;
  const backButton = <BackLinkButton to={LEADS_MANAGEMENT_PATH} label="Back to leads" />;

  if (detail.isLoading) return <DetailPageLoading />;
  if (detail.error) {
    return (
      <PageContent>
        <ErrorBanner message={detail.error} onRetry={() => void detail.reload()} />
      </PageContent>
    );
  }
  if (!lead) {
    return (
      <PageContent>
        <p className="text-sm text-muted-foreground">This lead is not available.</p>
        {backButton}
      </PageContent>
    );
  }

  return (
    <PageContent>
      {backButton}
      <LeadDetailHeader
        lead={lead}
        canReassign={canCrm("reassignLeads")}
        canConvert={lead.stage === "won" && !converted}
        canMerge={canCrm("mergeLeads") && !converted}
        canDelete={canCrm("deleteLeads")}
        ownerOptions={members.ownerOptions}
        onStage={page.stage.requestStage}
        onOwner={(ownerId) => void page.changeOwner(ownerId)}
        onEdit={() => page.form.openEditDialog(lead)}
        onMerge={() => setDialog("merge", true)}
        onHistory={() => setDialog("history", true)}
        onDelete={() => setDialog("delete", true)}
        onConvert={() => setDialog("convert", true)}
        onQuickAction={page.prompt.armQuickAction}
        onEditFollowUp={() => setDialog("followUp", true)}
      />
      <LeadComposer
        composer={page.composer}
        defaultOwnerId={lead.owner_id ?? page.teamMemberId ?? ""}
        ownerOptions={members.ownerOptions}
        memberOptions={members.memberOptions}
        notesOnly={converted}
      />
      <LeadTimeline
        entries={page.entries}
        memberName={members.memberName}
        currentMemberId={page.teamMemberId}
        isAdmin={canCrm("deleteLeads")}
        canEdit={!converted}
        actions={page.timelineActions}
        onCloseEntry={page.closeEntry}
      />
      <LeadDetailDialogs page={page} lead={lead} />
    </PageContent>
  );
}
