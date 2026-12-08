import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { CrmTabsNav } from "@/features/crm/components/CrmTabsNav";
import { LeadCloseFlowDialogs } from "@/features/crm/components/LeadCloseFlowDialogs";
import { LeadLogCallDialog } from "@/features/crm/components/LeadLogCallDialog";
import { LeadNextStepDialog } from "@/features/crm/components/LeadNextStepDialog";
import { TodayContent } from "@/features/crm/components/TodayContent";
import { TodayToolbar } from "@/features/crm/components/TodayToolbar";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { useLeadCloseFlow } from "@/features/crm/hooks/useLeadCloseFlow";
import { useLeadComposer } from "@/features/crm/hooks/useLeadComposer";
import { useTodayPage } from "@/features/crm/hooks/useTodayPage";
import type { LeadLogPrompt } from "@/features/crm/types/leadFlowTypes";
import type { MyDayFollowUp, MyDayMeeting, MyDayNewLead } from "@/features/crm/types/timelineTypes";
import { setNextFollowUp } from "@/services/crm/leadFollowUpsService";
import { PageShell } from "@/shared/components/PageShell";
import { showToast } from "@/shared/utils/showToast";

const FIRST_CONTACT_PROMPT: LeadLogPrompt = {
  title: "Log first contact?",
  description: "Save the call or WhatsApp so this lead leaves New.",
  callTitle: "Call",
};

/** Default landing for sales roles: what to do today (E4-S2). */
export function TodayPage() {
  const navigate = useNavigate();
  const { teamMemberId } = useAuth();
  const today = useTodayPage();
  const flow = useLeadCloseFlow(today.reload);
  const [rescheduleLeadId, setRescheduleLeadId] = useState<string | null>(null);
  const [firstContactLead, setFirstContactLead] = useState<MyDayNewLead | null>(null);
  const composer = useLeadComposer(firstContactLead?.id ?? "", today.reload);

  const log = (row: MyDayFollowUp | MyDayMeeting) => {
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
    <PageShell
      heading="Today"
      description="Who to talk to, and what is slipping."
      error={today.day.error ?? today.leadsQuery.error}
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
          <LeadNextStepDialog
            open={rescheduleLeadId !== null}
            title="Reschedule follow-up"
            onCancel={() => setRescheduleLeadId(null)}
            onSave={async (value) => {
              if (!rescheduleLeadId) return;
              try {
                await setNextFollowUp(rescheduleLeadId, value.date, value.time);
                showToast("success", "Follow-up rescheduled.");
                setRescheduleLeadId(null);
                await today.reload();
              } catch (err) {
                showToast("error", err instanceof Error ? err.message : "Could not reschedule.");
              }
            }}
          />
        </>
      }
    >
      <CrmTabsNav />
      <TodayToolbar today={today} />
      <TodayContent
        today={today}
        onLog={log}
        onLogNew={setFirstContactLead}
        onReschedule={setRescheduleLeadId}
      />
    </PageShell>
  );
}
