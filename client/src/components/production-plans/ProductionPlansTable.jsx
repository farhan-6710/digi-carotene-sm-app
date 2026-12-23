import { DeleteProductionPlansBar } from "@/components/production-plans/DeleteProductionPlansBar";
import { ProductionPlanClientFilter } from "@/components/production-plans/ProductionPlanClientFilter";
import { ProductionPlansTableRow } from "@/components/production-plans/ProductionPlansTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { PRODUCTION_PLANS_TABLE } from "@/constants/production-plans/productionPlansTable";
import { PRODUCTION_PLANNER_ALL_CLIENTS } from "@/constants/routes/productionPlansRoutes";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";

// The list of production plans, with its client filter and a checkbox per row for those who may delete
export function ProductionPlansTable({
  plans,
  clients,
  isLoading,
  canEdit,
  canDelete,
  onEditPlan,
  clientFilter,
  onClientFilterChange,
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
      emptyMessage={PRODUCTION_PLANS_TABLE.emptyMessage}
      isLoading={isLoading}
      emptyAction={emptyAction}
      isEmpty={plans.length === 0}
      headerAside={
        <TableFilters
          title="Plan filters"
          activeCount={clientFilter !== PRODUCTION_PLANNER_ALL_CLIENTS ? 1 : 0}
          leading={
            canDelete ? <DeleteProductionPlansBar selectedIds={selection.selectedIds} onClear={selection.clear} /> : null
          }
        >
          <ProductionPlanClientFilter
            value={clientFilter}
            onChange={onClientFilterChange}
            clients={clients}
            disabled={isLoading}
          />
        </TableFilters>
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
