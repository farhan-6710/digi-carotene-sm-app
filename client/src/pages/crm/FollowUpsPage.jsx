import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { AllLeadActivities } from "@/components/crm/AllLeadActivities";
import { CloseActivityDialog } from "@/components/leads/CloseActivityDialog";
import { LeadNextStepDialog } from "@/components/leads/LeadNextStepDialog";
import { LogCallSheet } from "@/components/leads/LogCallSheet";
import { FollowUpsSkeleton } from "@/components/crm/skeletons/FollowUpsSkeleton";
import { FollowUpsContent } from "@/components/crm/FollowUpsContent";
import { FollowUpsToolbar } from "@/components/crm/FollowUpsToolbar";
import { PageLayout } from "@/components/layout/PageLayout";
import { SCOPE_ALL, SCOPE_ME, FOLLOW_UPS_TAB_PARAM, FOLLOW_UPS_TABS } from "@/constants/crm/followUps";
import { FOLLOW_UPS_OWNER_PARAM } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { rescheduleFollowUp } from "@/services/crm/leadActivitiesService";
import { fetchLeads } from "@/services/crm/leadsService";
import { fetchFollowUps } from "@/services/crm/followUpsService";
import { quickPickValue } from "@/utils/crm/leadFollowUpPickUtils";

const TAB_IDS = FOLLOW_UPS_TABS.map((item) => item.id);

// The first page of the sales roles: what to do today
export function FollowUpsPage() {
  const { teamMemberId } = useAuth();
  const { settings } = useCrmConfig();
  const canViewAll = usePermissions().canCrm("viewAllLeads");
  const [tab, setTab] = useUrlParam(FOLLOW_UPS_TAB_PARAM, "todo", TAB_IDS);
  const [pickedScope, setPickedScope] = useUrlParam(FOLLOW_UPS_OWNER_PARAM, ""); // me, all or the id of a member
  const [date, setDate] = useState(null); // null is today
  const [closing, setClosing] = useState(null);
  const [rescheduling, setRescheduling] = useState(null);
  const [firstContactLead, setFirstContactLead] = useState(null);

  // Until the user picks someone, show the fallback owner of the CRM settings, else the user
  const scope = canViewAll ? (pickedScope || settings.fallback_owner_id || SCOPE_ME) : SCOPE_ME;
  const memberId = scope === SCOPE_ME ? teamMemberId : scope;
  const ownerId = scope === SCOPE_ALL ? null : memberId;

  // Fetch the work of the day, and the leads for the lists beside it
  const todayQuery = useQuery({ queryKey: QUERY_KEYS.TODAY(ownerId, date), queryFn: () => fetchFollowUps(ownerId, date) });
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const error = todayQuery.error ?? leadsQuery.error;

  const reload = () => {
    void todayQuery.refetch();
    void leadsQuery.refetch();
  };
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
            <LogCallSheet lead={firstContactLead} onClose={() => setFirstContactLead(null)} />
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
      <FollowUpsToolbar
        tab={tab}
        onTabChange={setTab}
        canViewAll={canViewAll}
        scope={scope}
        onScopeChange={setPickedScope}
        date={date}
        onDateChange={setDate}
      />
      {tab === "all" ? <AllLeadActivities /> : null}
      {tab !== "all" && (todayQuery.isPending || leadsQuery.isPending) ? (
        <FollowUpsSkeleton activity={tab === "activity"} showSideCards={!date} />
      ) : null}
      {tab !== "all" && todayQuery.data && leadsQuery.data ? (
        <FollowUpsContent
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
