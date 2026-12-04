import { useState } from "react";

import { LeadCloseFlowDialogs } from "@/features/crm/components/LeadCloseFlowDialogs";
import { LeadNextStepDialog } from "@/features/crm/components/LeadNextStepDialog";
import { MyDaySections } from "@/features/crm/components/MyDaySection";
import { useLeadCloseFlow } from "@/features/crm/hooks/useLeadCloseFlow";
import { useMyDayQuery } from "@/features/crm/hooks/useMyDayQuery";
import type { MyDayFollowUp, MyDayMeeting } from "@/features/crm/types/types";
import { setNextFollowUp } from "@/services/leadFollowUpsService";
import { PageShell } from "@/shared/components/PageShell";
import { Button } from "@/shared/ui/button";
import { showToast } from "@/shared/utils/showToast";

/** Default landing for sales roles: what to do today (E4-S2). */
export function MyDayPage() {
  const day = useMyDayQuery();
  const flow = useLeadCloseFlow(day.reload);
  const [rescheduleLeadId, setRescheduleLeadId] = useState<string | null>(null);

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
      heading="My Day"
      description="Overdue follow-ups, what's due today, new leads nobody has called, and today's meetings."
      error={day.error}
      onRetry={() => void day.reload()}
      actions={
        day.canViewAll ? (
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => day.setEveryone((current) => !current)}
          >
            {day.everyone ? "Showing everyone" : "Showing me"}
          </Button>
        ) : null
      }
      dialog={
        <>
          <LeadCloseFlowDialogs flow={flow} />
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
                await day.reload();
              } catch (err) {
                showToast("error", err instanceof Error ? err.message : "Could not reschedule.");
              }
            }}
          />
        </>
      }
    >
      {day.isLoading ? <p className="text-sm text-muted-foreground">Loading your day…</p> : null}
      <MyDaySections
        overdue={day.data.overdue}
        dueToday={day.data.dueToday}
        newLeads={day.data.newLeads}
        meetings={day.data.meetings}
        onLog={log}
        onReschedule={setRescheduleLeadId}
      />
    </PageShell>
  );
}
