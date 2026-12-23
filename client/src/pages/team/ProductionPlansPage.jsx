import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { ProductionPlanFormSheet } from "@/components/production-plans/ProductionPlanFormSheet";
import { ProductionPlansFilters } from "@/components/production-plans/ProductionPlansFilters";
import { ProductionPlansTable } from "@/components/production-plans/ProductionPlansTable";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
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
import { fetchProductionPlans } from "@/services/production-plans/productionPlansService";
import { groupPlans, sortPlansByShoot } from "@/utils/production-plans/planList";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const SHOW_VALUES = PLANS_SHOW_OPTIONS.map((option) => option.value);

// The list of production plans: all, or only those that wait for the person looking
export function ProductionPlansPage() {
  const { teamMemberId } = useAuth();
  const { can, role } = usePermissions();
  const canCreate = can("productionPlans.create");
  const isApprover = isAdminOrManagerRole(role);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // The filters. The client and what is shown are also in the address
  const [searchQuery, setSearchQuery] = useState("");
  const [clientId, setClientId] = useUrlParam(PLANS_CLIENT_PARAM, PLANS_ALL_CLIENTS);
  const [show, setShow] = useUrlParam(PLANS_SHOW_PARAM, "all", SHOW_VALUES);

  // Fetch the plans, and the clients for the filter
  const plans = useQuery({ queryKey: QUERY_KEYS.PRODUCTION_PLANS, queryFn: fetchProductionPlans });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });
  const reload = () => {
    void plans.refetch();
    void clients.refetch();
  };

  // The plans of the chosen client, for each choice above the list
  const matches = sortPlansByShoot(plans.data ?? []).filter(
    (plan) =>
      (clientId === PLANS_ALL_CLIENTS || plan.client_id === clientId) &&
      matchesTableSearch(searchQuery, [plan.plan_name, plan.clients?.client_name]),
  );
  const groups = groupPlans(matches, { memberId: teamMemberId, isApprover });

  // Rejected contents wait for those who write them, not for admins and managers
  const choices = PLANS_SHOW_OPTIONS.filter(({ value }) => value !== "rejected" || !isApprover).map(
    ({ value, label }) => ({ id: value, label, count: plans.data ? groups[value].length : undefined }),
  );

  const isFiltered = searchQuery.trim() !== "" || clientId !== PLANS_ALL_CLIENTS;
  const allEmptyMessage = canCreate ? "No plans yet. Add the first one for a client." : "You are not on a plan yet.";
  const showEmptyMessage = show === "all" ? allEmptyMessage : "Nothing waits for you here.";

  return (
    <PageLayout
      heading="Production plans"
      description="What we shoot for each client, and what still has to be approved before the shoot."
      error={(plans.error ?? clients.error)?.message}
      onRetry={reload}
      actions={
        canCreate ? (
          <Button variant="accent" onClick={() => setIsFormOpen(true)}>
            <Plus aria-hidden="true" />
            Add plan
          </Button>
        ) : null
      }
      dialog={isFormOpen ? <ProductionPlanFormSheet plan={null} onClose={() => setIsFormOpen(false)} /> : null}
    >
      {plans.isLoadingError ? null : (
        <>
          <ViewSwitch label="Show" items={choices} value={show} onChange={setShow} />
          {/* Tall enough that a short list does not move the switch on a scrolled page */}
          <TabFadeIn tab={show} className="min-h-dvh">
            <ProductionPlansTable
              plans={groups[show]}
              person={{ role, memberId: teamMemberId }}
              isLoading={plans.isPending}
              canDelete={can("productionPlans.delete")}
              emptyPicture={isFiltered ? "nothing-found" : show === "all" ? "no-plans" : "all-caught-up"}
              emptyMessage={isFiltered ? "No plans match these filters." : showEmptyMessage}
              emptyAction={canCreate && show === "all" ? { label: "Add plan", onClick: () => setIsFormOpen(true) } : undefined}
              filters={
                <ProductionPlansFilters
                  searchQuery={searchQuery}
                  onSearchQueryChange={setSearchQuery}
                  clients={clients.data ?? []}
                  clientId={clientId}
                  onClientChange={setClientId}
                  disabled={plans.isPending}
                />
              }
            />
          </TabFadeIn>
        </>
      )}
    </PageLayout>
  );
}
