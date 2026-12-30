import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ClientProductionPlansTable } from "@/components/client-portal/ClientProductionPlansTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { TableFilters } from "@/components/shared/TableFilters";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { CLIENT_LIST_PARAM, CLIENT_PLANS_CHOICES } from "@/constants/client-portal/listChoices";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { groupClientPlans } from "@/utils/client-portal/clientPlans";
import { sortPlansByShoot } from "@/utils/production-plans/productionPlanList";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const SHOW_VALUES = CLIENT_PLANS_CHOICES.map(({ id }) => id);
const NO_PLANS = { picture: "no-plans", message: "No plans yet. We tell you when the first one is ready to read." };
const NOTHING_TO_APPROVE = { picture: "all-caught-up", message: "Nothing waits for your approval." };
const NOTHING_FOUND = { picture: "nothing-found", message: "No plans match this search." };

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

  // Without the client or the plans there is no list to show, only the message
  const hasNoList = Boolean(problem) || plans.isLoadingError;
  let empty = show === "all" ? NO_PLANS : NOTHING_TO_APPROVE;
  if (searchQuery.trim()) empty = NOTHING_FOUND;
  const search = (
    <TableSearchInput
      value={searchQuery}
      onChange={setSearchQuery}
      placeholder="Search plans"
      disabled={plans.isPending}
    />
  );

  return (
    <PageLayout
      heading="Plans"
      description="Open a plan to see what we want to shoot, then approve each content or ask for a change."
      error={problem ?? plans.error?.message}
      onRetry={problem ? undefined : () => void plans.refetch()}
      controls={hasNoList ? null : <ViewSwitch label="Show" items={choices} value={show} onChange={setShow} />}
    >
      {hasNoList ? null : (
        <FadeInOnChange tab={show}>
          <ClientProductionPlansTable
            plans={groups[show]}
            isLoading={plans.isPending}
            emptyPicture={empty.picture}
            emptyMessage={empty.message}
            filters={<TableFilters search={search} />}
          />
        </FadeInOnChange>
      )}
    </PageLayout>
  );
}
