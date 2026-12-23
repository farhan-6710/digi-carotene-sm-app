import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { AllLeadActivities } from "@/components/crm/AllLeadActivities";
import { CloseActivityDialog } from "@/components/leads/CloseActivityDialog";
import { LeadNextStepDialog } from "@/components/leads/LeadNextStepDialog";
import { LogFirstContactDialog } from "@/components/leads/LogFirstContactDialog";
import { TodaySkeleton } from "@/components/crm/skeletons/TodaySkeleton";
import { TodayContent } from "@/components/crm/TodayContent";
import { TodayToolbar } from "@/components/crm/TodayToolbar";
import { PageLayout } from "@/components/layout/PageLayout";
import { SCOPE_ALL, SCOPE_ME, TODAY_TAB_PARAM, TODAY_TABS } from "@/constants/crm/today";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { rescheduleFollowUp } from "@/services/crm/leadActivitiesService";
import { fetchLeads } from "@/services/crm/leadsService";
import { fetchToday } from "@/services/crm/todayService";
import { quickPickValue } from "@/utils/crm/leadFollowUpPickUtils";

// The first page of the sales roles: what to do today
export function FollowUpsPage() {
  const { teamMemberId } = useAuth();
  const { settings } = useCrmConfig();
  const canViewAll = usePermissions().canCrm("viewAllLeads");
  const [params, setParams] = useSearchParams();
  const [pickedScope, setPickedScope] = useState(null); // me, all or the id of a member
  const [date, setDate] = useState(null); // null is today
  const [closing, setClosing] = useState(null);
  const [rescheduling, setRescheduling] = useState(null);
  const [firstContactLead, setFirstContactLead] = useState(null);

  // Until the user picks someone, show the fallback owner of the CRM settings, else the user
  const scope = canViewAll ? (pickedScope ?? settings.fallback_owner_id ?? SCOPE_ME) : SCOPE_ME;
  const memberId = scope === SCOPE_ME ? teamMemberId : scope;
  const ownerId = scope === SCOPE_ALL ? null : memberId;
  const tab = TODAY_TABS.find(({ id }) => id === params.get(TODAY_TAB_PARAM))?.id ?? "todo";

  // Fetch the work of the day, and the leads for the lists beside it
  const todayQuery = useQuery({ queryKey: QUERY_KEYS.TODAY(ownerId, date), queryFn: () => fetchToday(ownerId, date) });
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const error = todayQuery.error ?? leadsQuery.error;

  const reload = () => {
    void todayQuery.refetch();
    void leadsQuery.refetch();
  };
  const changeTab = (next) => setParams(next === "todo" ? {} : { [TODAY_TAB_PARAM]: next }, { replace: true });
  const openClose = (row) =>
    setClosing(
      "from_time" in row
        ? { kind: "meeting", id: row.id, label: "Meeting" }
        : { kind: "follow_up", id: row.id, label: "Follow-up" },
    );

  return (
    <PageLayout
      heading="Follow-ups"
      description="Who to talk to today, and what is slipping."
      error={error?.message}
      onRetry={reload}
      dialog={
        <>
          <CloseActivityDialog activity={closing} onClose={() => setClosing(null)} />
          {firstContactLead ? (
            <LogFirstContactDialog lead={firstContactLead} onClose={() => setFirstContactLead(null)} />
          ) : null}
          {rescheduling ? (
            <LeadNextStepDialog
              title="Reschedule follow-up"
              initial={{ ...quickPickValue("tomorrow"), note: rescheduling.note ?? "" }}
              saveFollowUp={(followUp) => rescheduleFollowUp(rescheduling.id, followUp)}
              savedText="Follow-up rescheduled."
              onClose={() => setRescheduling(null)}
            />
          ) : null}
        </>
      }
    >
      <TodayToolbar
        tab={tab}
        onTabChange={changeTab}
        canViewAll={canViewAll}
        scope={scope}
        onScopeChange={setPickedScope}
        date={date}
        onDateChange={setDate}
      />
      {tab === "all" ? <AllLeadActivities /> : null}
      {tab !== "all" && (todayQuery.isPending || leadsQuery.isPending) ? (
        <TodaySkeleton activity={tab === "activity"} showSideCards={!date} />
      ) : null}
      {tab !== "all" && todayQuery.data && leadsQuery.data ? (
        <TodayContent
          today={todayQuery.data}
          leads={ownerId ? leadsQuery.data.filter((lead) => lead.owner_id === ownerId) : leadsQuery.data}
          tab={tab}
          scope={scope}
          date={date}
          onLog={openClose}
          onLogNew={setFirstContactLead}
          onReschedule={setRescheduling}
        />
      ) : null}
    </PageLayout>
  );
}
