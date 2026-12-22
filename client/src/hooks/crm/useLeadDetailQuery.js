import { useCallback } from "react";

import { fetchEntityAuditLog } from "@/services/crm/leadHistoryService";
import { fetchLeadAttachments } from "@/services/crm/leadAttachmentsService";
import { fetchLeadCalls } from "@/services/crm/leadCallsService";
import { fetchLeadMeetings } from "@/services/crm/leadMeetingsService";
import { fetchLeadTasks } from "@/services/crm/leadTasksService";
import { fetchLeadFollowUps } from "@/services/crm/leadFollowUpsService";
import { fetchLeadById, fetchLeadStageHistory } from "@/services/crm/leadDetailService";
import { fetchLeadNotes } from "@/services/crm/leadNotesService";
import { useFetch } from "@/hooks/shared/useFetch";

const EMPTY = {
  lead: null,
  notes: [],
  attachments: [],
  followUps: [],
  tasks: [],
  meetings: [],
  calls: [],
  stageHistory: [],
  audit: [],
};

/** Lead + everything shown on its timeline. RLS returns null for leads the user cannot see. */
export function useLeadDetailQuery(leadId) {
  const load = useCallback(async () => {
    if (!leadId) return EMPTY;
    const lead = await fetchLeadById(leadId);
    if (!lead) return EMPTY;

    const [notes, attachments, followUps, tasks, meetings, calls, stageHistory, audit] =
      await Promise.all([
        fetchLeadNotes(leadId),
        fetchLeadAttachments(leadId),
        fetchLeadFollowUps(leadId),
        fetchLeadTasks(leadId),
        fetchLeadMeetings(leadId),
        fetchLeadCalls(leadId),
        fetchLeadStageHistory(leadId),
        fetchEntityAuditLog("lead", leadId),
      ]);
    return { lead, notes, attachments, followUps, tasks, meetings, calls, stageHistory, audit };
  }, [leadId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, EMPTY);
  return { ...data, isLoading, error, setError, reload };
}
