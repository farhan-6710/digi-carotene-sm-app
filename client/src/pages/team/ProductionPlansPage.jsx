import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { ProductionPlanFormSheet } from "@/components/production-plans/ProductionPlanFormSheet";
import { ProductionPlansFilters } from "@/components/production-plans/ProductionPlansFilters";
import { ProductionPlansTable } from "@/components/production-plans/ProductionPlansTable";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import {
  PLANS_ALL_CLIENTS,
  PLANS_CLIENT_PARAM,
  PLANS_SHOW_OPTIONS,
  PLANS_SHOW_PARAM,
} from "@/constants/routes/productionPlansRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePlanPerson } from "@/hooks/production-plans/usePlanPerson";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchProductionPlans } from "@/services/production-plans/productionPlansService";
import { groupPlans, sortPlansByShoot } from "@/utils/production-plans/productionPlanList";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const SHOW_VALUES = PLANS_SHOW_OPTIONS.map((option) => option.value);

// The list of production plans: all, or only those that wait for the person looking
export function ProductionPlansPage() {
  const person = usePlanPerson();
  const { can } = usePermission();
  const canCreate = can("productionPlans.create");
  const canReadClients = can("clients.read");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // The filters. The client and what is shown are also in the address
  const [searchQuery, setSearchQuery] = useState("");
  const [clientId, setClientId] = useUrlParam(PLANS_CLIENT_PARAM, PLANS_ALL_CLIENTS);
  const [show, setShow] = useUrlParam(PLANS_SHOW_PARAM, "all", SHOW_VALUES);

  // Fetch the plans, and the clients for the filter, for who may see them
  const plans = useQuery({ queryKey: QUERY_KEYS.PRODUCTION_PLANS, queryFn: fetchProductionPlans });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients, enabled: canReadClients });
  const reload = () => [plans, clients].forEach((query) => query.isError && void query.refetch());

  // The plans of the chosen client, for each choice above the list
  const matches = sortPlansByShoot(plans.data ?? []).filter(
    (plan) =>
      (clientId === PLANS_ALL_CLIENTS || plan.client_id === clientId) &&
      matchesTableSearch(searchQuery, [plan.plan_name, plan.clients?.client_name]),
  );
  const groups = groupPlans(matches, person);

  // Rejected contents wait for those who write them, not for those who approve
  const changesRejected = person.canEditContents && !person.isApprover;
  const choices = PLANS_SHOW_OPTIONS.filter(({ value }) => value !== "rejected" || changesRejected).map(
    ({ value, label }) => ({ id: value, label, count: plans.data ? groups[value].length : undefined }),
  );

  const isFiltered = searchQuery.trim() !== "" || clientId !== PLANS_ALL_CLIENTS;
  const allEmptyMessage = canCreate ? "No plans yet. Add the first one for a client." : "You are not on a plan yet.";
  const showEmptyMessage = show === "all" ? allEmptyMessage : "Nothing waits for you here.";
  const showEmptyPicture = show === "all" ? "no-plans" : "all-caught-up";

  return (
    <PageLayout
      heading="Production plans"
      description="See what to shoot for each client, and what still needs approval before the shoot."
      error={(plans.error ?? clients.error)?.message}
      onRetry={reload}
      actions={
        <PermissionButton permission="productionPlans.create" variant="primary" onClick={() => setIsFormOpen(true)}>
          <Plus aria-hidden="true" />
          Add plan
        </PermissionButton>
      }
      dialog={isFormOpen ? <ProductionPlanFormSheet plan={null} onClose={() => setIsFormOpen(false)} /> : null}
      controls={plans.isLoadingError ? null : <ViewSwitch label="Show" items={choices} value={show} onChange={setShow} />}
    >
      {plans.isLoadingError ? null : (
        <FadeInOnChange tab={show}>
          <ProductionPlansTable
            plans={groups[show]}
            person={person}
            isLoading={plans.isPending}
            emptyPicture={isFiltered ? "nothing-found" : showEmptyPicture}
            emptyMessage={isFiltered ? "No plans match these filters." : showEmptyMessage}
            emptyAction={canCreate && show === "all" ? { label: "Add plan", onClick: () => setIsFormOpen(true) } : undefined}
            filters={
              <ProductionPlansFilters
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                clients={canReadClients ? (clients.data ?? []) : null}
                clientId={clientId}
                onClientChange={setClientId}
                disabled={plans.isPending}
              />
            }
          />
        </FadeInOnChange>
      )}
    </PageLayout>
  );
}
