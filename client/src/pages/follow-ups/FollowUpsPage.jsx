import { useQuery } from "@tanstack/react-query";

import { FollowUpsToDo } from "@/components/follow-ups/FollowUpsToDo";
import { LastContactTable } from "@/components/follow-ups/LastContactTable";
import { LeadActivitiesTable } from "@/components/follow-ups/LeadActivitiesTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { PageTabs } from "@/components/shared/PageTabs";
import { FOLLOW_UPS_TAB_PARAM, FOLLOW_UPS_TABS, SCOPE_ALL, SCOPE_ME } from "@/constants/follow-ups/followUps";
import { FOLLOW_UPS_OWNER_PARAM } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchLeads } from "@/services/leads/leadsService";

const TAB_IDS = FOLLOW_UPS_TABS.map((item) => item.id);

// The first page of the CRM: who to contact today, and which leads go quiet
export function FollowUpsPage() {
  const { teamMemberId } = useAuth();
  const config = useCrmSettings();
  const members = useCrmMembers();
  const canViewAll = usePermission().getScope("leads.read") === "all";
  const [tab] = useUrlParam(FOLLOW_UPS_TAB_PARAM, "todo", TAB_IDS);
  const [pickedScope, setScope] = useUrlParam(FOLLOW_UPS_OWNER_PARAM, ""); // me, all or the id of a member

  // Until the user picks someone, show the fallback owner of the CRM settings, else the user
  const wantedScope = canViewAll ? pickedScope || config.settings.fallback_owner_id || SCOPE_ME : SCOPE_ME;
  const scope = wantedScope === teamMemberId ? SCOPE_ME : wantedScope;
  const memberId = scope === SCOPE_ME ? teamMemberId : scope;
  const ownerId = scope === SCOPE_ALL ? null : memberId;

  // Fetch the leads, for the last contact and for what goes cold. They wait for the settings, which say when a lead is cold
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const allLeads = config.isLoading ? undefined : leadsQuery.data;
  const leads = ownerId ? allLeads?.filter((lead) => lead.owner_id === ownerId) : allLeads;

  // Someone who left the team can still be in the address or in the settings
  const others = members.ownerOptions.filter((option) => option.value !== teamMemberId);
  const isListed = [SCOPE_ME, SCOPE_ALL, ...others.map((option) => option.value)].includes(scope);
  const scopeOptions = [
    { value: SCOPE_ME, label: "Me" },
    { value: SCOPE_ALL, label: "Everyone" },
    ...others,
    ...(isListed ? [] : [{ value: scope, label: members.memberName(scope) }]),
  ];

  // The tabs keep the chosen person
  const ownerQuery = pickedScope ? `&${FOLLOW_UPS_OWNER_PARAM}=${pickedScope}` : "";
  const tabs = FOLLOW_UPS_TABS.map((item) => ({ ...item, to: `?${FOLLOW_UPS_TAB_PARAM}=${item.id}${ownerQuery}` }));

  const ownerPicker =
    canViewAll && tab !== "all" ? (
      <FilterSelect label="Owner" value={scope} options={scopeOptions} onChange={setScope} disabled={config.isLoading || members.isLoading} />
    ) : null;

  return (
    <PageLayout
      heading="Follow-ups"
      description={FOLLOW_UPS_TABS.find((item) => item.id === tab).description}
      tabs={<PageTabs label="Follow-ups" items={tabs} activeId={tab} />}
      error={tab === "all" ? null : (leadsQuery.error?.message ?? config.error ?? members.error)}
      onRetry={() => {
        void leadsQuery.refetch();
        void config.reload();
        void members.reload();
      }}
      wideAction={ownerPicker}
    >
      <div className="space-y-6">
        {tab === "todo" ? (
          <FollowUpsToDo leads={leads} scope={scope} ownerId={ownerId} isReady={!config.isLoading} />
        ) : null}
        {tab === "activity" && !leadsQuery.isLoadingError ? <LastContactTable leads={leads} /> : null}
        {tab === "all" ? <LeadActivitiesTable /> : null}
      </div>
    </PageLayout>
  );
}
