import { useMemo, useState } from "react";

import { ClientProductionPlansTable } from "@/components/client-portal/ClientProductionPlansTable";
import { useClientPortal } from "@/hooks/client-portal/useClientPortal";
import { PageLayout } from "@/components/layout/PageLayout";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

export function ClientProductionPlannerPage() {
  const { productionPlans, loading, error } = useClientPortal();
  const [searchQuery, setSearchQuery] = useState("");
  const filteredPlans = useMemo(
    () =>
      productionPlans.filter((plan) =>
        matchesTableSearch(searchQuery, [plan.plan_name, plan.plan_description]),
      ),
    [productionPlans, searchQuery],
  );

  return (
    <PageLayout
      heading="Production Planner"
      description="Review shoot plans for your brand. Open a plan to set Client approval on each piece of content."
      error={error && !loading ? error : null}
    >
      {error && productionPlans.length === 0 ? null : (
        <ClientProductionPlansTable
          plans={filteredPlans}
          isLoading={loading}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
        />
      )}
    </PageLayout>
  );
}
