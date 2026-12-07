import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";

import { LeadCloseFlowDialogs } from "@/features/crm/components/LeadCloseFlowDialogs";
import { LeadComposer } from "@/features/crm/components/LeadComposer";
import { LeadConvertDialog } from "@/features/crm/components/LeadConvertDialog";
import { LeadDetailHeader } from "@/features/crm/components/LeadDetailHeader";
import { LeadDialog } from "@/features/crm/components/LeadDialog";
import { LeadHistorySheet } from "@/features/crm/components/LeadHistorySheet";
import { LeadLogCallDialog } from "@/features/crm/components/LeadLogCallDialog";
import { LeadMergeDialog } from "@/features/crm/components/LeadMergeDialog";
import { LeadNextStepDialog } from "@/features/crm/components/LeadNextStepDialog";
import { LeadStageChangeDialog } from "@/features/crm/components/LeadStageChangeDialog";
import { LeadTimeline } from "@/features/crm/components/LeadTimeline";
import { LEADS_MANAGEMENT_PATH } from "@/features/crm/constants/routes";
import { setNextFollowUp } from "@/services/crm/leadFollowUpsService";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import { useLeadCloseFlow } from "@/features/crm/hooks/useLeadCloseFlow";
import { useLeadComposer } from "@/features/crm/hooks/useLeadComposer";
import { useLeadDetailQuery } from "@/features/crm/hooks/useLeadDetailQuery";
import { useLeadDialog } from "@/features/crm/hooks/useLeadDialog";
import { useLeadLogCallPrompt } from "@/features/crm/hooks/useLeadLogCallPrompt";
import { useLeadStageChange } from "@/features/crm/hooks/useLeadStageChange";
import { useLeadTimelineActions } from "@/features/crm/hooks/useLeadTimelineActions";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadTimelineEntry } from "@/features/crm/types/types";
import { buildLeadTimeline } from "@/features/crm/utils/leadTimelineUtils";
import { bulkUpdateLeads } from "@/services/crm/leadActionsService";
import { patchLead } from "@/services/crm/leadsService";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { Button } from "@/shared/ui/button";
import { showToast } from "@/shared/utils/showToast";

export function LeadDetailPage() {
  const { leadId = "" } = useParams();
  const navigate = useNavigate();
  const { teamMemberId } = useAuth();
  const { canCrm } = usePermissions();
  const { stageLabel } = useCrmConfig();
  const members = useCrmMembers();
  const detail = useLeadDetailQuery(leadId);
  const form = useLeadDialog({ reload: detail.reload, setError: detail.setError });
  const composer = useLeadComposer(leadId, detail.reload);
  const prompt = useLeadLogCallPrompt(detail.lead?.owner_id ?? teamMemberId, composer.logCall);
  const hasContact = detail.calls.some((call) => call.status === "completed") || detail.meetings.length > 0;
  const stage = useLeadStageChange({
    lead: detail.lead,
    hasContactActivity: hasContact,
    reload: detail.reload,
    onNeedsCallLog: prompt.askAfterStageMove,
  });
  const timelineActions = useLeadTimelineActions(detail.reload);
  const closeFlow = useLeadCloseFlow(detail.reload);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [mergeOpen, setMergeOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [followUpOpen, setFollowUpOpen] = useState(false);

  const lead = detail.lead;
  const converted = Boolean(lead?.converted_client_id);
  const entries = useMemo(
    () => (lead ? buildLeadTimeline(detail, { stageLabel, memberName: members.memberName }) : []),
    [detail, lead, members.memberName, stageLabel],
  );

  const closeEntry = (entry: LeadTimelineEntry) => {
    if (!lead || entry.kind === "note" || entry.kind === "attachment" || entry.kind === "stage" || entry.kind === "audit") return;
    closeFlow.startClose({
      kind: entry.kind,
      id: entry.refId,
      leadId: lead.id,
      leadStage: lead.stage,
      label: entry.title,
    });
  };

  const changeOwner = async (ownerId: string) => {
    if (!lead) return;
    try {
      await patchLead(lead.id, { owner_id: ownerId });
      showToast("success", "Owner updated.");
      await detail.reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not reassign.");
    }
  };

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
        <Button asChild variant="outline"><Link to={LEADS_MANAGEMENT_PATH}>Back to leads</Link></Button>
      </PageContent>
    );
  }

  return (
    <PageContent>
      <Button asChild variant="outline" className="rounded-full">
        <Link to={LEADS_MANAGEMENT_PATH}><ArrowLeft className="size-4" /> Back to leads</Link>
      </Button>
      <LeadDetailHeader
        lead={lead}
        canReassign={canCrm("reassignLeads")}
        canConvert={lead.stage === "won" && !converted}
        canMerge={canCrm("mergeLeads") && !converted}
        canDelete={canCrm("deleteLeads")}
        ownerOptions={members.ownerOptions}
        onStage={stage.requestStage}
        onOwner={(ownerId) => void changeOwner(ownerId)}
        onEdit={() => form.openEditDialog(lead)}
        onMerge={() => setMergeOpen(true)}
        onHistory={() => setHistoryOpen(true)}
        onDelete={() => setDeleteOpen(true)}
        onConvert={() => setConvertOpen(true)}
        onQuickAction={prompt.armQuickAction}
        onEditFollowUp={() => setFollowUpOpen(true)}
      />
      <LeadComposer
        composer={composer}
        defaultOwnerId={lead.owner_id ?? teamMemberId ?? ""}
        ownerOptions={members.ownerOptions}
        memberOptions={members.memberOptions}
        notesOnly={converted}
      />
      <LeadTimeline
        entries={entries}
        memberName={members.memberName}
        currentMemberId={teamMemberId}
        isAdmin={canCrm("deleteLeads")}
        canEdit={!converted}
        actions={timelineActions}
        onCloseEntry={closeEntry}
      />
      <LeadDialog {...form.dialog} />
      <LeadStageChangeDialog {...stage.dialog} />
      <LeadNextStepDialog open={stage.needsNextStep} isSaving={stage.isSaving} onSave={stage.saveNextStep} />
      <LeadNextStepDialog
        open={followUpOpen}
        title="Set next follow-up"
        onCancel={() => setFollowUpOpen(false)}
        onSave={async (value) => {
          try {
            await setNextFollowUp(lead.id, value.date, value.time);
            showToast("success", "Follow-up updated.");
            setFollowUpOpen(false);
            await detail.reload();
          } catch (err) {
            showToast("error", err instanceof Error ? err.message : "Could not update follow-up.");
          }
        }}
      />
      <LeadLogCallDialog prompt={prompt.prompt} onSkip={prompt.skip} onLog={prompt.log} />
      <LeadCloseFlowDialogs flow={closeFlow} />
      <LeadHistorySheet open={historyOpen} onOpenChange={setHistoryOpen} entries={detail.audit} />
      <LeadMergeDialog lead={lead} open={mergeOpen} onOpenChange={setMergeOpen} onMerged={detail.reload} />
      <LeadConvertDialog lead={lead} open={convertOpen} onOpenChange={setConvertOpen} onConverted={detail.reload} />
      <ConfirmationModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Remove this lead?"
        description="It moves to Deleted and can be restored for 30 days."
        confirmLabel="Remove"
        confirmVariant="destructive"
        onConfirm={async () => {
          await bulkUpdateLeads([lead.id], "delete");
          showToast("success", "Lead removed.");
          setDeleteOpen(false);
          navigate(`${LEADS_MANAGEMENT_PATH}?deleted=1`);
        }}
      />
    </PageContent>
  );
}
