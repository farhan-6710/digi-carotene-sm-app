import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ClientProductionPlansTable } from "@/components/client-portal/ClientProductionPlansTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { TableFilters } from "@/components/shared/TableFilters";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { CLIENT_LIST_PARAM, CLIENT_PLANS_CHOICES } from "@/constants/client-portal/listChoices";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { groupClientPlans } from "@/utils/client-portal/clientPlans";
import { sortPlansByShoot } from "@/utils/production-plans/planList";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const SHOW_VALUES = CLIENT_PLANS_CHOICES.map(({ id }) => id);

// The production plans of the client: all, or only those with contents to approve
export function ClientProductionPlansPage() {
  const { clientId, problem } = useOwnClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [show, setShow] = useUrlParam(CLIENT_LIST_PARAM, "all", SHOW_VALUES);

  // Fetch the plans
  const plans = useQuery({
    queryKey: QUERY_KEYS.CLIENT_PRODUCTION_PLANS(clientId),
    queryFn: () => fetchProductionPlansByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const matches = sortPlansByShoot(plans.data ?? []).filter((plan) =>
    matchesTableSearch(searchQuery, [plan.plan_name, plan.plan_description]),
  );
  const groups = groupClientPlans(matches);
  const choices = CLIENT_PLANS_CHOICES.map((choice) => ({
    ...choice,
    count: plans.data ? groups[choice.id].length : undefined,
  }));

  const isSearching = searchQuery.trim() !== "";
  const emptyMessage =
    show === "all" ? "No plans yet. We tell you when the first one is ready to read." : "Nothing waits for your approval.";

  return (
    <PageLayout
      heading="Plans"
      description="What we want to shoot for you. Open a plan to approve each content, or to ask for a change."
      error={problem ?? plans.error?.message}
      onRetry={problem ? undefined : () => void plans.refetch()}
    >
      {problem || plans.isLoadingError ? null : (
        <>
          <ViewSwitch label="Show" items={choices} value={show} onChange={setShow} />
          {/* Tall enough that a short list does not move the switch on a scrolled page */}
          <TabFadeIn tab={show} className="min-h-dvh">
            <ClientProductionPlansTable
              plans={groups[show]}
              isLoading={plans.isPending}
              emptyPicture={isSearching ? "nothing-found" : show === "all" ? "no-plans" : "all-caught-up"}
              emptyMessage={isSearching ? "No plans match this search." : emptyMessage}
              filters={
                <TableFilters
                  search={
                    <TableSearchInput
                      value={searchQuery}
                      onChange={setSearchQuery}
                      placeholder="Search plans"
                      disabled={plans.isPending}
                    />
                  }
                />
              }
            />
          </TabFadeIn>
        </>
      )}
    </PageLayout>
  );
}
