import { DeleteProductionPlansBar } from "@/components/production-plans/DeleteProductionPlansBar";
import { ProductionPlansTableRow } from "@/components/production-plans/ProductionPlansTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { PRODUCTION_PLANS_TABLE } from "@/constants/production-plans/productionPlansTable";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";

// The list of production plans, with a check box per row for those who may delete
export function ProductionPlansTable({ plans, person, isLoading, canDelete, filters, emptyPicture, emptyMessage, emptyAction }) {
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
          onToggleSelect={canDelete ? selection.toggle : undefined}
        />
      ))}
    </DataTable>
  );
}
