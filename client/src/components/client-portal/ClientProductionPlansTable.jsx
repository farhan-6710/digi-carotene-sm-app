import { format } from "date-fns";

import { buildClientProductionPlanDetailPath } from "@/constants/routes/clientPortalRoutes";
import { CLIENT_PRODUCTION_PLANS_TABLE } from "@/constants/client-portal/productionPlansTable";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanFormUtils";
import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { cn } from "@/lib/utils";

// The production plans of the client. A row opens the plan
export function ClientProductionPlansTable({
  plans,
  isLoading,
  searchQuery,
  onSearchQueryChange,
}) {
  return (
    <DataTable
      title={CLIENT_PRODUCTION_PLANS_TABLE.title}
      description={CLIENT_PRODUCTION_PLANS_TABLE.description}
      gridClass={CLIENT_PRODUCTION_PLANS_TABLE.gridClass}
      columns={CLIENT_PRODUCTION_PLANS_TABLE.columns}
      emptyPicture={searchQuery.trim() ? "nothing-found" : "no-plans"}
      emptyMessage={
        searchQuery.trim()
          ? "No production plans match that search."
          : CLIENT_PRODUCTION_PLANS_TABLE.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={plans.length === 0}
      actions={
        <TableFilters
          search={
            <TableSearchInput
              value={searchQuery}
              onChange={onSearchQueryChange}
              placeholder="Search plans"
              disabled={isLoading}
            />
          }
        />
      }
    >
      {plans.map((plan) => (
        <DataTableRow
          key={plan.id}
          to={buildClientProductionPlanDetailPath(plan.id)}
          className={cn(
            "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
            CLIENT_PRODUCTION_PLANS_TABLE.gridClass,
          )}
        >
          <p className="text-sm font-medium text-foreground">
            {plan.plan_name}
          </p>
          <p className="text-sm text-muted-foreground">
            {plan.shoot_date
              ? format(new Date(plan.shoot_date), "MMM d, yyyy")
              : "—"}
          </p>
          <p className="text-sm text-muted-foreground">
            {formatPlanDeliverables(plan) || "—"}
          </p>
        </DataTableRow>
      ))}
    </DataTable>
  );
}
