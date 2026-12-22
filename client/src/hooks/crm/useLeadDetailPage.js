import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { LEADS_MANAGEMENT_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { useLeadCloseFlow } from "@/hooks/crm/useLeadCloseFlow";
import { useLeadComposer } from "@/hooks/crm/useLeadComposer";
import { useLeadDetailQuery } from "@/hooks/crm/useLeadDetailQuery";
import { useLeadStageChange } from "@/hooks/crm/useLeadStageChange";
import { useLeadTimelineActions } from "@/hooks/crm/useLeadTimelineActions";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { nextFollowUpDraft } from "@/utils/crm/leadFollowUpPickUtils";
import { buildLeadTimeline } from "@/utils/crm/leadTimelineUtils";
import { setNextFollowUp } from "@/services/crm/leadFollowUpsService";
import { updateLeadOwner, updateLeadsInBulk } from "@/services/crm/leadsService";
import { showToast } from "@/utils/shared/showToast";

/** Lead, timeline, composer, stage flow, dialogs and quick actions for the lead detail page. */
export function useLeadDetailPage(leadId) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const { stageLabel } = useCrmConfig();
  const members = useCrmMembers();
  const detail = useLeadDetailQuery(leadId);
  const composer = useLeadComposer(leadId, detail.reload);
  const stage = useLeadStageChange({ lead: detail.lead, reload: detail.reload });
  const timelineActions = useLeadTimelineActions(detail.reload);
  const closeFlow = useLeadCloseFlow(detail.reload);
  const [open, setOpen] = useState({ edit: false, history: false, merge: false, convert: false, delete: false, followUp: false });
  const setDialog = (name, value) => setOpen((current) => ({ ...current, [name]: value }));

  const lead = detail.lead;
  const entries = useMemo(
    () => (lead ? buildLeadTimeline(detail, { stageLabel, memberName: members.memberName }) : []),
    [detail, lead, members.memberName, stageLabel],
  );

  const closeEntry = (entry) => {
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

  const changeOwner = async (ownerId) => {
    if (!lead) return;
    try {
      await updateLeadOwner(lead.id, ownerId);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      showToast("success", "Owner updated.");
      await detail.reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not reassign.");
    }
  };

  const saveFollowUp = async (value) => {
    if (!lead) return;
    try {
      await setNextFollowUp(lead.id, value.date, value.time, value.note);
      showToast("success", "Follow-up updated.");
      setDialog("followUp", false);
      await detail.reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not update follow-up.");
    }
  };

  const deleteLead = async () => {
    if (!lead) return;
    try {
      const { changed } = await updateLeadsInBulk({ ids: [lead.id], action: "delete" });
      if (!changed) throw new Error("This lead could not be removed. Reload the page.");
      showToast("success", "Lead removed.");
      setDialog("delete", false);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      navigate(`${LEADS_MANAGEMENT_PATH}?deleted=1`);
    } catch (err) {
      showToast("error", err.message);
    }
  };

  return {
    teamMemberId,
    members,
    detail,
    lead,
    converted: Boolean(lead?.converted_client_id),
    entries,
    composer,
    stage,
    timelineActions,
    closeFlow,
    open,
    setDialog,
    closeEntry,
    followUpDraft: nextFollowUpDraft(detail.followUps),
    changeOwner,
    saveFollowUp,
    deleteLead,
  };
}
