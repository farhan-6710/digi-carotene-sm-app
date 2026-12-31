import { AssignmentRuleRow } from "@/components/crm-settings/AssignmentRuleRow";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SortableList } from "@/components/shared/SortableList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useSaveOrder } from "@/hooks/shared/useSaveOrder";
import { updateAssignmentRuleOrder } from "@/services/crm-settings/assignmentRulesService";

// The assignment rules in the order they are checked. members: the team, for the names in a rule
export function AssignmentRulesList({ rules, members, isLoading, readOnly, onEdit, onDelete }) {
  const { sortedItems, isSavingOrder, saveOrder } = useSaveOrder({
    items: rules,
    saveIds: (ids) => updateAssignmentRuleOrder({ ids }),
    queryKey: QUERY_KEYS.ASSIGNMENT_RULES,
  });

  if (isLoading) return <RowsSkeleton />;

  if (rules.length === 0) {
    return (
      <p className="py-2 text-sm text-muted-foreground">
        No rules yet, so every new lead without an owner goes to the fallback owner.
        {readOnly ? "" : " Add a rule to share leads by source, campaign, city or service."}
      </p>
    );
  }

  return (
    <SortableList
      items={sortedItems}
      getLabel={(rule) => rule.name}
      canSort={!readOnly}
      disabled={isSavingOrder}
      onSort={saveOrder}
      renderRow={(rule, index) => (
        <AssignmentRuleRow
          rule={rule}
          number={index + 1}
          readOnly={readOnly}
          members={members}
          onEdit={() => onEdit(rule)}
          onDelete={() => onDelete(rule)}
        />
      )}
    />
  );
}
