import { useMemo } from "react";

import { ProductionPlanRow } from "@/features/production-planner/components/ProductionPlanRow";
import { ProductionPlanClientFilter } from "@/features/production-planner/components/ProductionPlanClientFilter";
import { PRODUCTION_PLANNER_BULK_GRID_CLASS, productionPlannerColumns, productionPlannerDirectoryConfig } from "@/features/production-planner/constants/productionPlannerDirectory";
import { PRODUCTION_PLANNER_ALL_CLIENTS } from "@/features/production-planner/constants/routes";
import type { ProductionPlansTableProps } from "@/features/production-planner/types/components";
import { DirectoryBulkDeleteBar } from "@/shared/components/DirectoryBulkDeleteBar";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { useBulkSelectColumns } from "@/shared/hooks/useBulkSelectColumns";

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
}: ProductionPlansTableProps) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const columns = useBulkSelectColumns(productionPlannerColumns, {
    enabled: canDelete,
    allVisibleSelected: allVisibleSelected,
    onToggleAllVisible: onToggleAllVisible,
    ariaLabel: "Select all production plans",
    disabled: isLoading || plans.length === 0,
  });

  return (
    <DirectoryTable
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
        <ListingFiltersChrome
          title="Plan filters"
          activeCount={
            clientFilter !== PRODUCTION_PLANNER_ALL_CLIENTS ? 1 : 0
          }
          leading={
            canDelete && onClearSelection && onBulkDelete ? (
              <DirectoryBulkDeleteBar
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
        </ListingFiltersChrome>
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
    </DirectoryTable>
  );
}
