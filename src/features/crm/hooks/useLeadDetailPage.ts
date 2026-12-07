import { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { LEADS_MANAGEMENT_PATH } from "@/features/crm/constants/routes";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import { useLeadCloseFlow } from "@/features/crm/hooks/useLeadCloseFlow";
import { useLeadComposer } from "@/features/crm/hooks/useLeadComposer";
import { useLeadDetailQuery } from "@/features/crm/hooks/useLeadDetailQuery";
import { useLeadDialog } from "@/features/crm/hooks/useLeadDialog";
import { useLeadLogCallPrompt } from "@/features/crm/hooks/useLeadLogCallPrompt";
import { useLeadStageChange } from "@/features/crm/hooks/useLeadStageChange";
import { useLeadTimelineActions } from "@/features/crm/hooks/useLeadTimelineActions";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadTimelineEntry } from "@/features/crm/types/timelineTypes";
import { buildLeadTimeline } from "@/features/crm/utils/leadTimelineUtils";
import { bulkUpdateLeads } from "@/services/crm/leadActionsService";
import { setNextFollowUp } from "@/services/crm/leadFollowUpsService";
import { patchLead } from "@/services/crm/leadsService";
import { showToast } from "@/shared/utils/showToast";

/** Lead, timeline, composer, stage flow, dialogs and quick actions for the lead detail page. */
export function useLeadDetailPage(leadId: string) {
  const navigate = useNavigate();
  const { teamMemberId } = useAuth();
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
  const [open, setOpen] = useState({ history: false, merge: false, convert: false, delete: false, followUp: false });
  const setDialog = (name: keyof typeof open, value: boolean) => setOpen((current) => ({ ...current, [name]: value }));

  const lead = detail.lead;
  const entries = useMemo(
    () => (lead ? buildLeadTimeline(detail, { stageLabel, memberName: members.memberName }) : []),
    [detail, lead, members.memberName, stageLabel],
  );

  const closeEntry = (entry: LeadTimelineEntry) => {
    // Notes, attachments, stage changes and audit rows cannot be closed.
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

  const saveFollowUp = async (value: { date: string; time: string }) => {
    if (!lead) return;
    try {
      await setNextFollowUp(lead.id, value.date, value.time);
      showToast("success", "Follow-up updated.");
      setDialog("followUp", false);
      await detail.reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not update follow-up.");
    }
  };

  const deleteLead = async () => {
    if (!lead) return;
    await bulkUpdateLeads([lead.id], "delete");
    showToast("success", "Lead removed.");
    setDialog("delete", false);
    navigate(`${LEADS_MANAGEMENT_PATH}?deleted=1`);
  };

  return {
    teamMemberId,
    members,
    detail,
    lead,
    converted: Boolean(lead?.converted_client_id),
    entries,
    form,
    composer,
    prompt,
    stage,
    timelineActions,
    closeFlow,
    open,
    setDialog,
    closeEntry,
    changeOwner,
    saveFollowUp,
    deleteLead,
  };
}
