import { DeleteProductionPlansBar } from "@/components/production-plans/DeleteProductionPlansBar";
import { ProductionPlanClientFilter } from "@/components/production-plans/ProductionPlanClientFilter";
import { ProductionPlansTableRow } from "@/components/production-plans/ProductionPlansTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { PRODUCTION_PLANS_TABLE } from "@/constants/production-plans/productionPlansTable";
import { PLANS_ALL_CLIENTS, PLANS_SHOW_OPTIONS } from "@/constants/routes/productionPlansRoutes";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";

// The list of production plans, with its filters and a checkbox per row for those who may delete
export function ProductionPlansTable({
  plans,
  clients,
  isLoading,
  canEdit,
  canDelete,
  onEditPlan,
  clientFilter,
  onClientFilterChange,
  show,
  onShowChange,
  emptyAction,
}) {
  const selection = useBulkSelection(plans.map((plan) => plan.id));
  const columns = useBulkSelectColumns(PRODUCTION_PLANS_TABLE.columns, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all production plans",
    disabled: isLoading || plans.length === 0,
  });

  return (
    <DataTable
      title={PRODUCTION_PLANS_TABLE.title}
      description={PRODUCTION_PLANS_TABLE.description}
      gridClass={canDelete ? PRODUCTION_PLANS_TABLE.bulkGridClass : PRODUCTION_PLANS_TABLE.gridClass}
      columns={columns}
      emptyMessage={show === "all" ? PRODUCTION_PLANS_TABLE.emptyMessage : "No plan waits for you."}
      count={isLoading ? undefined : plans.length}
      isLoading={isLoading}
      emptyAction={emptyAction}
      isEmpty={plans.length === 0}
      actions={
        <>
          {canDelete ? (
            <DeleteProductionPlansBar selectedIds={selection.selectedIds} onClear={selection.clear} />
          ) : null}
          <TableFilters activeCount={(clientFilter !== PLANS_ALL_CLIENTS ? 1 : 0) + (show !== "all" ? 1 : 0)}>
            <FilterSelect
              label="Show"
              value={show}
              options={PLANS_SHOW_OPTIONS}
              onChange={onShowChange}
              isActive={show !== "all"}
            />
            <ProductionPlanClientFilter
              value={clientFilter}
              onChange={onClientFilterChange}
              clients={clients}
              disabled={isLoading}
            />
          </TableFilters>
        </>
      }
    >
      {plans.map((plan) => (
        <ProductionPlansTableRow
          key={plan.id}
          plan={plan}
          canEdit={canEdit}
          canDelete={canDelete}
          selected={selection.isSelected(plan.id)}
          onToggleSelect={selection.toggle}
          onEditPlan={onEditPlan}
        />
      ))}
    </DataTable>
  );
}
