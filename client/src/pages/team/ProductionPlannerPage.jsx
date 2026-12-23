import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { ProductionPlanFormDialog } from "@/components/production-plans/ProductionPlanFormDialog";
import { ProductionPlansTable } from "@/components/production-plans/ProductionPlansTable";
import { Button } from "@/components/ui/button";
import {
  PRODUCTION_PLANNER_ALL_CLIENTS,
  PRODUCTION_PLANNER_CLIENT_PARAM,
} from "@/constants/routes/productionPlansRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchProductionPlans } from "@/services/production-plans/productionPlansService";

// The list of production plans
export function ProductionPlannerPage() {
  const { can } = usePermissions();
  const canCreate = can("productionPlans.create");
  const canEdit = can("productionPlans.update");

  // The client filter, kept in the address
  const [clientFilter, setClientFilter] = useUrlParam(PRODUCTION_PLANNER_CLIENT_PARAM, PRODUCTION_PLANNER_ALL_CLIENTS);

  // The form dialog. No plan means a new one
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);

  // Fetch the plans, and the clients for the filter
  const plans = useQuery({ queryKey: QUERY_KEYS.PRODUCTION_PLANS, queryFn: fetchProductionPlans });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });

  const openForm = (plan) => {
    setEditingPlan(plan);
    setIsFormOpen(true);
  };

  const reload = () => {
    void plans.refetch();
    void clients.refetch();
  };

  const shownPlans = (plans.data ?? []).filter(
    (plan) => clientFilter === PRODUCTION_PLANNER_ALL_CLIENTS || plan.client_id === clientFilter,
  );

  return (
    <PageLayout
      heading="Production Planner"
      description="Create production plans for clients, then open a plan to add content and track approvals."
      error={plans.error?.message ?? clients.error?.message}
      onRetry={reload}
      actions={
        canCreate ? (
          <Button onClick={() => openForm(null)}>
            <Plus className="mr-2 size-4" />
            Add Plan
          </Button>
        ) : null
      }
      dialog={
        canCreate || canEdit ? (
          <ProductionPlanFormDialog plan={editingPlan} open={isFormOpen} onOpenChange={setIsFormOpen} />
        ) : null
      }
    >
      {plans.isLoadingError ? null : (
        <ProductionPlansTable
          plans={shownPlans}
          clients={clients.data ?? []}
          isLoading={plans.isPending}
          canEdit={canEdit}
          canDelete={can("productionPlans.delete")}
          onEditPlan={openForm}
          clientFilter={clientFilter}
          onClientFilterChange={setClientFilter}
          emptyAction={canCreate ? { label: "Add plan", onClick: () => openForm(null) } : undefined}
        />
      )}
    </PageLayout>
  );
}
