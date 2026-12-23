import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { ProductionPlanFormDialog } from "@/components/production-plans/ProductionPlanFormDialog";
import { ProductionPlansTable } from "@/components/production-plans/ProductionPlansTable";
import { Button } from "@/components/ui/button";
import {
  PLANS_ALL_CLIENTS,
  PLANS_CLIENT_PARAM,
  PLANS_SHOW_OPTIONS,
  PLANS_SHOW_PARAM,
} from "@/constants/routes/productionPlansRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchTodaysPlans } from "@/services/dashboard/dashboardService";
import { fetchProductionPlans } from "@/services/production-plans/productionPlansService";
import { getWaitingPlans } from "@/utils/dashboard/waitingPlans";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

const SHOW_VALUES = PLANS_SHOW_OPTIONS.map((option) => option.value);

// The list of production plans: all, or only those that wait for the person looking
export function ProductionPlansPage() {
  const { teamMemberId } = useAuth();
  const { can, role } = usePermissions();
  const canCreate = can("productionPlans.create");
  const canEdit = can("productionPlans.update");

  // The filters, kept in the address
  const [clientFilter, setClientFilter] = useUrlParam(PLANS_CLIENT_PARAM, PLANS_ALL_CLIENTS);
  const [show, setShow] = useUrlParam(PLANS_SHOW_PARAM, "all", SHOW_VALUES);

  // The form dialog. No plan means a new one
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);

  // Fetch the plans, and the clients for the filter
  const plans = useQuery({ queryKey: QUERY_KEYS.PRODUCTION_PLANS, queryFn: fetchProductionPlans });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });

  // The plans that wait for this person, the same as on the Dashboard
  const openPlans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans, enabled: show !== "all" });
  const person = { memberId: teamMemberId, isApprover: isAdminOrManagerRole(role) };
  const waitingIds = show === "all" ? [] : getWaitingPlans(openPlans.data ?? [], person)[show].map((plan) => plan.id);

  const openForm = (plan) => {
    setEditingPlan(plan);
    setIsFormOpen(true);
  };

  const reload = () => {
    void plans.refetch();
    void clients.refetch();
    if (openPlans.isError) void openPlans.refetch();
  };

  const shownPlans = (plans.data ?? []).filter(
    (plan) =>
      (clientFilter === PLANS_ALL_CLIENTS || plan.client_id === clientFilter) &&
      (show === "all" || waitingIds.includes(plan.id)),
  );

  return (
    <PageLayout
      heading="Production plans"
      description="Create production plans for clients, then open a plan to add content and track approvals."
      error={(plans.error ?? clients.error ?? openPlans.error)?.message}
      onRetry={reload}
      actions={
        canCreate ? (
          <Button onClick={() => openForm(null)}>
            <Plus />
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
      {plans.isLoadingError || openPlans.isLoadingError ? null : (
        <ProductionPlansTable
          plans={shownPlans}
          clients={clients.data ?? []}
          isLoading={plans.isPending || openPlans.isLoading}
          canEdit={canEdit}
          canDelete={can("productionPlans.delete")}
          onEditPlan={openForm}
          clientFilter={clientFilter}
          onClientFilterChange={setClientFilter}
          show={show}
          onShowChange={setShow}
          emptyAction={canCreate ? { label: "Add plan", onClick: () => openForm(null) } : undefined}
        />
      )}
    </PageLayout>
  );
}
