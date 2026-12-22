import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ClientProductionPlansTable } from "@/components/client-portal/ClientProductionPlansTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The production plans of the client
export function ClientProductionPlannerPage() {
  const { clientId, clientQuery, problem } = useOwnClient();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch the plans
  const plans = useQuery({
    queryKey: QUERY_KEYS.CLIENT_PRODUCTION_PLANS(clientId),
    queryFn: () => fetchProductionPlansByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const shownPlans = (plans.data ?? []).filter((plan) =>
    matchesTableSearch(searchQuery, [plan.plan_name, plan.plan_description]),
  );

  return (
    <PageLayout
      heading="Production Planner"
      description="Review shoot plans for your brand. Open a plan to set Client approval on each piece of content."
      error={problem ?? plans.error?.message}
      onRetry={problem ? undefined : () => void plans.refetch()}
    >
      {problem || plans.isLoadingError ? null : (
        <ClientProductionPlansTable
          plans={shownPlans}
          isLoading={plans.isPending || clientQuery.isPending}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
        />
      )}
    </PageLayout>
  );
}
