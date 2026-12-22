import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { CrmSection } from "@/components/crm/CrmSection";
import { LeadCloseFlowDialogs } from "@/components/crm/LeadCloseFlowDialogs";
import { LeadLogCallDialog } from "@/components/crm/LeadLogCallDialog";
import { LeadNextStepDialog } from "@/components/crm/LeadNextStepDialog";
import { TodayContent } from "@/components/crm/TodayContent";
import { TodayToolbar } from "@/components/crm/TodayToolbar";
import { quickPickValue } from "@/utils/crm/leadFollowUpPickUtils";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { FIRST_CONTACT_PROMPT } from "@/constants/crm/today";
import { useLeadCloseFlow } from "@/hooks/crm/useLeadCloseFlow";
import { useLeadComposer } from "@/hooks/crm/useLeadComposer";
import { useTodayPage } from "@/hooks/crm/useTodayPage";
import { updateLeadFollowUp } from "@/services/crm/leadFollowUpsService";
import { showToast } from "@/utils/shared/showToast";

/** Default landing for sales roles: what to do today (E4-S2). */
export function TodayPage() {
  const navigate = useNavigate();
  const { teamMemberId } = useAuth();
  const today = useTodayPage();
  const flow = useLeadCloseFlow(today.reload);
  const [rescheduling, setRescheduling] = useState(null);
  const [firstContactLead, setFirstContactLead] = useState(null);
  const composer = useLeadComposer(firstContactLead?.id ?? "", today.reload);

  const log = (row) => {
    const isMeeting = "from_time" in row;
    flow.startClose({
      kind: isMeeting ? "meeting" : "follow_up",
      id: row.id,
      leadId: row.lead_id,
      leadStage: row.lead?.stage ?? "new",
      label: isMeeting ? "Meeting" : "Follow-up",
    });
  };

  return (
    <CrmSection
      error={today.day.error ?? today.leadsQuery.error?.message}
      onRetry={() => void today.reload()}
      dialog={
        <>
          <LeadCloseFlowDialogs flow={flow} />
          <LeadLogCallDialog
            prompt={firstContactLead ? FIRST_CONTACT_PROMPT : null}
            onSkip={() => setFirstContactLead(null)}
            onLog={async (outcome, note) => {
              if (!firstContactLead) return;
              const saved = await composer.logCall({
                title: "Call",
                outcome,
                note: note.trim(),
                durationMinutes: 5,
                ownerId: firstContactLead.owner_id ?? teamMemberId,
              });
              if (!saved) return;
              const leadId = firstContactLead.id;
              setFirstContactLead(null);
              navigate(buildLeadDetailPath(leadId));
            }}
          />
          {rescheduling ? (
            <LeadNextStepDialog
              open
              title="Reschedule follow-up"
              initial={{ ...quickPickValue("tomorrow"), note: rescheduling.note ?? "" }}
              onCancel={() => setRescheduling(null)}
              onSave={async ({ date, time, note }) => {
                try {
                  await updateLeadFollowUp(rescheduling.id, { followUpDate: date, followUpTime: time, note });
                  showToast("success", "Follow-up rescheduled.");
                  setRescheduling(null);
                  await today.reload();
                } catch (err) {
                  showToast("error", err instanceof Error ? err.message : "Could not reschedule.");
                }
              }}
            />
          ) : null}
        </>
      }
    >
      <TodayToolbar today={today} />
      <TodayContent
        today={today}
        onLog={log}
        onLogNew={setFirstContactLead}
        onReschedule={setRescheduling}
      />
    </CrmSection>
  );
}
