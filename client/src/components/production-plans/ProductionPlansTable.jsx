import { DeleteProductionPlansBar } from "@/components/production-plans/DeleteProductionPlansBar";
import { ProductionPlansTableRow } from "@/components/production-plans/ProductionPlansTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { PRODUCTION_PLANS_TABLE } from "@/constants/production-plans/productionPlansTable";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { usePermission } from "@/hooks/shared/usePermission";

// The list of production plans, with a check box per row for those who may delete. A plan that this person may not
// delete can't be ticked. person: from usePlanPerson
export function ProductionPlansTable({ plans, person, isLoading, filters, emptyPicture, emptyMessage, emptyAction }) {
  const { can } = usePermission();
  const canDelete = can("productionPlans.delete");
  const deletableIds = plans.filter((plan) => can("productionPlans.delete", plan)).map((plan) => plan.id);
  const selection = useBulkSelection(deletableIds);
  const columns = useBulkSelectColumns(PRODUCTION_PLANS_TABLE.columns, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all production plans",
    disabled: isLoading || deletableIds.length === 0,
  });

  return (
    <DataTable
      title="Plans"
      count={isLoading ? undefined : plans.length}
      gridClass={canDelete ? PRODUCTION_PLANS_TABLE.bulkGridClass : PRODUCTION_PLANS_TABLE.gridClass}
      columns={columns}
      isLoading={isLoading}
      isEmpty={plans.length === 0}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
      emptyAction={emptyAction}
      actions={
        <>
          {canDelete ? (
            <DeleteProductionPlansBar selectedIds={selection.selectedIds} onClear={selection.clear} />
          ) : null}
          {filters}
        </>
      }
    >
      {plans.map((plan) => (
        <ProductionPlansTableRow
          key={plan.id}
          plan={plan}
          person={person}
          isSelected={selection.isSelected(plan.id)}
          canSelect={deletableIds.includes(plan.id)}
          onToggleSelect={canDelete ? selection.toggle : undefined}
        />
      ))}
    </DataTable>
  );
}
