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

// Whose leads the page shows: those of the picked person, or only the own ones when the role may not see more
function getScope({ canViewAll, pickedScope, teamMemberId }) {
  if (!canViewAll || pickedScope === teamMemberId) return SCOPE_ME;
  return pickedScope;
}

// Whose follow-ups to show. scope: "me", "all" or the id of a member
function FollowUpsOwnerFilter({ scope, onChange }) {
  const { teamMemberId } = useAuth();
  const { ownerOptions, memberName, isLoading } = useCrmMembers();
  const people = [
    { value: SCOPE_ALL, label: "Everyone" },
    { value: SCOPE_ME, label: "Me" },
    ...ownerOptions.filter((option) => option.value !== teamMemberId),
  ];
  // Someone who left the team can still be in the address
  const isListed = people.some((option) => option.value === scope);
  const options = isListed ? people : [...people, { value: scope, label: memberName(scope) }];

  return (
    <FilterSelect hasNameInside label="Owner" value={scope} options={options} onChange={onChange} disabled={isLoading} />
  );
}

// The first page of the CRM: who to contact today, and which leads go quiet
export function FollowUpsPage() {
  const { teamMemberId } = useAuth();
  const config = useCrmSettings();
  const members = useCrmMembers();
  const canViewAll = usePermission().getScope("leads.read") === "all";
  const [tab] = useUrlParam(FOLLOW_UPS_TAB_PARAM, "todo", TAB_IDS);
  const [pickedScope, setScope] = useUrlParam(FOLLOW_UPS_OWNER_PARAM, SCOPE_ALL); // me, all or the id of a member

  const scope = getScope({ canViewAll, pickedScope, teamMemberId });
  const memberId = scope === SCOPE_ME ? teamMemberId : scope;
  const ownerId = scope === SCOPE_ALL ? null : memberId;

  // Fetch the leads, for the last contact and for what goes cold. They wait for the settings, which say when a lead is cold
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const allLeads = config.isLoading ? undefined : leadsQuery.data;
  const leads = ownerId ? allLeads?.filter((lead) => lead.owner_id === ownerId) : allLeads;

  // The tabs keep the chosen person
  const ownerQuery = pickedScope === SCOPE_ALL ? "" : `&${FOLLOW_UPS_OWNER_PARAM}=${pickedScope}`;
  const tabs = FOLLOW_UPS_TABS.map((item) => ({ ...item, to: `?${FOLLOW_UPS_TAB_PARAM}=${item.id}${ownerQuery}` }));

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
      wideAction={
        canViewAll && tab !== "all" ? (
          <FollowUpsOwnerFilter scope={scope} onChange={setScope} />
        ) : null
      }
    >
      <div className="space-y-section">
        {tab === "todo" ? (
          <FollowUpsToDo leads={leads} scope={scope} ownerId={ownerId} isReady={!config.isLoading} />
        ) : null}
        {tab === "activity" && !leadsQuery.isLoadingError ? <LastContactTable leads={leads} /> : null}
        {tab === "all" ? <LeadActivitiesTable /> : null}
      </div>
    </PageLayout>
  );
}
