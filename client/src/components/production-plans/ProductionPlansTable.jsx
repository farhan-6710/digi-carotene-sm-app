import { useMemo } from "react";

import { ProductionPlanRow } from "@/components/production-plans/ProductionPlanRow";
import { ProductionPlanClientFilter } from "@/components/production-plans/ProductionPlanClientFilter";
import { PRODUCTION_PLANNER_BULK_GRID_CLASS, productionPlannerColumns, productionPlannerDirectoryConfig } from "@/constants/production-plans/productionPlannerDirectory";
import { PRODUCTION_PLANNER_ALL_CLIENTS } from "@/constants/routes/productionPlansRoutes";
import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";

export function ProductionPlansTable({
  plans,
  isLoading,
  canEdit,
  canDelete = false,
  selectedIds = [],
  allVisibleSelected = false,
  isDeleting = false,
  onToggleSelect,
  onToggleAllVisible,
  onClearSelection,
  onBulkDelete,
  onEdit,
  clientFilter,
  onClientFilterChange,
  clientOptions,
  emptyAction,
}) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const columns = useBulkSelectColumns(productionPlannerColumns, {
    enabled: canDelete,
    allVisibleSelected: allVisibleSelected,
    onToggleAllVisible: onToggleAllVisible,
    ariaLabel: "Select all production plans",
    disabled: isLoading || plans.length === 0,
  });

  return (
    <DataTable
      title={productionPlannerDirectoryConfig.title}
      description={productionPlannerDirectoryConfig.description}
      gridClass={
        canDelete
          ? PRODUCTION_PLANNER_BULK_GRID_CLASS
          : productionPlannerDirectoryConfig.gridClass
      }
      columns={columns}
      emptyMessage={productionPlannerDirectoryConfig.emptyMessage}
      isLoading={isLoading}
      emptyAction={emptyAction}
      isEmpty={plans.length === 0}
      headerAside={
        <TableFilters
          title="Plan filters"
          activeCount={
            clientFilter !== PRODUCTION_PLANNER_ALL_CLIENTS ? 1 : 0
          }
          leading={
            canDelete && onClearSelection && onBulkDelete ? (
              <BulkDeleteBar
                selectedCount={selectedIds.length}
                singularLabel="plan"
                pluralLabel="plans"
                isDeleting={isDeleting}
                onClear={onClearSelection}
                onConfirmDelete={onBulkDelete}
              />
            ) : null
          }
        >
          <ProductionPlanClientFilter
            value={clientFilter}
            onChange={onClientFilterChange}
            clients={clientOptions}
            disabled={isLoading}
          />
        </TableFilters>
      }
    >
      {plans.map((plan) => (
        <ProductionPlanRow
          key={plan.id}
          plan={plan}
          canEdit={canEdit}
          canDelete={canDelete}
          selected={selectedSet.has(plan.id)}
          onToggleSelect={onToggleSelect}
          onEdit={onEdit}
        />
      ))}
    </DataTable>
  );
}
