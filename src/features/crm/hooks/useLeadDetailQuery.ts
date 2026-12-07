import { useCallback } from "react";

import type { LeadDetail } from "@/features/crm/types/types";
import { fetchEntityAuditLog } from "@/services/crm/auditLogService";
import {
  fetchLeadAttachments,
  fetchLeadCalls,
  fetchLeadMeetings,
  fetchLeadTasks,
} from "@/services/crm/leadActivitiesService";
import { fetchLeadFollowUps } from "@/services/crm/leadFollowUpsService";
import { fetchLeadById, fetchLeadNotes, fetchLeadStageHistory } from "@/services/crm/leadsService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY: LeadDetail = {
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
export function useLeadDetailQuery(leadId: string) {
  const load = useCallback(async (): Promise<LeadDetail> => {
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
