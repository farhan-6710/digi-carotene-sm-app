import { format } from "date-fns";

import { buildClientProductionPlanDetailPath } from "@/constants/routes/clientPortalRoutes";
import {
  CLIENT_PLANS_ROW_GRID_CLASS,
  clientPlansDirectoryConfig,
} from "@/constants/client-portal/productionPlannerDirectory";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanFormUtils";
import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { cn } from "@/lib/utils";

export function ClientProductionPlansTable({
  plans,
  isLoading,
  searchQuery,
  onSearchQueryChange,
}) {
  return (
    <DataTable
      title={clientPlansDirectoryConfig.title}
      description={clientPlansDirectoryConfig.description}
      gridClass={clientPlansDirectoryConfig.gridClass}
      columns={clientPlansDirectoryConfig.columns}
      emptyMessage={
        searchQuery.trim()
          ? "No production plans match that search."
          : clientPlansDirectoryConfig.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={plans.length === 0}
      headerAside={
        <TableFilters
          title="Plan filters"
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
            CLIENT_PLANS_ROW_GRID_CLASS,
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
