import { useParams } from "react-router";

import { LeadComposer } from "@/features/crm/components/LeadComposer";
import { LeadDetailDialogs } from "@/features/crm/components/LeadDetailDialogs";
import { LeadDetailHeader } from "@/features/crm/components/LeadDetailHeader";
import { LeadDetailSidebar } from "@/features/crm/components/LeadDetailSidebar";
import { LeadTimeline } from "@/features/crm/components/LeadTimeline";
import { LeadDetailSkeleton } from "@/features/crm/components/skeletons/LeadDetailSkeleton";
import { LEADS_MANAGEMENT_PATH } from "@/features/crm/constants/routes";
import { useLeadDetailPage } from "@/features/crm/hooks/useLeadDetailPage";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { usePermissions } from "@/shared/hooks/usePermissions";

export function LeadDetailPage() {
  const { leadId = "" } = useParams();
  const { canCrm } = usePermissions();
  const page = useLeadDetailPage(leadId);
  const { lead, detail, members, converted, setDialog } = page;
  const editLead = lead && !converted ? () => page.form.openEditDialog(lead) : undefined;
  const backButton = <BackLinkButton to={LEADS_MANAGEMENT_PATH} label="Back to leads" />;

  // Reloads after a save keep the page on screen; the spinner is only for the first load of a lead.
  if ((detail.isLoading && lead?.id !== leadId) || members.isLoading) {
    return (
      <PageContent>
        {backButton}
        <LeadDetailSkeleton />
      </PageContent>
    );
  }
  if (detail.error) {
    return (
      <PageContent>
        {backButton}
        <ErrorBanner message={detail.error} onRetry={() => void detail.reload()} />
      </PageContent>
    );
  }
  if (!lead) {
    return (
      <PageContent>
        {backButton}
        <div className="rounded-xl border border-border bg-card px-4 py-12 text-center">
          <p className="font-semibold">Lead not available</p>
          <p className="text-sm text-muted-foreground">It may have been removed, or you do not have access.</p>
        </div>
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
        onEditFollowUp={() => setDialog("followUp", true)}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 lg:order-last">
          <LeadDetailSidebar
            lead={lead}
            entries={page.entries}
            canClose={!converted}
            onCloseEntry={page.closeEntry}
            onEdit={editLead}
          />
        </div>
        <div className="min-w-0 space-y-4">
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
        </div>
      </div>
      <LeadDetailDialogs page={page} lead={lead} />
    </PageContent>
  );
}
