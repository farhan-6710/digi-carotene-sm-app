import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

import { AssignmentRuleFormSheet } from "@/components/crm-settings/AssignmentRuleFormSheet";
import { AssignmentRuleRow } from "@/components/crm-settings/AssignmentRuleRow";
import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { DeleteAssignmentRuleDialog } from "@/components/crm-settings/DeleteAssignmentRuleDialog";
import { FallbackOwnerField } from "@/components/crm-settings/FallbackOwnerField";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SortableList } from "@/components/shared/SortableList";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { useSaveOrder } from "@/hooks/shared/useSaveOrder";
import { fetchAssignmentRules, updateAssignmentRuleOrder } from "@/services/crm-settings/assignmentRulesService";

// Who gets a new lead: the rules in the order they are checked, and the owner when none matches
export function AssignmentRulesCard({ readOnly }) {
  const [editingRule, setEditingRule] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingRule, setDeletingRule] = useState(null);
  const members = useCrmMembers();

  // Fetch the rules using the assignment rules API
  const rulesQuery = useQuery({ queryKey: QUERY_KEYS.ASSIGNMENT_RULES, queryFn: fetchAssignmentRules });
  const rules = rulesQuery.data ?? [];
  const { sortedItems, isSavingOrder, saveOrder } = useSaveOrder({
    items: rules,
    saveIds: (ids) => updateAssignmentRuleOrder({ ids }),
    queryKey: QUERY_KEYS.ASSIGNMENT_RULES,
  });
  const isLoading = rulesQuery.isPending || members.isLoading;
  const error = rulesQuery.error?.message ?? members.error;

  const ownerOptions = members.owners.map((member) => ({
    value: member.id,
    label: member.on_leave ? `${member.member_name} (on leave)` : member.member_name,
  }));

  // rule: null adds a new one
  const openForm = (rule) => {
    setEditingRule(rule);
    setIsFormOpen(true);
  };
  const reload = () => {
    void rulesQuery.refetch();
    void members.reload();
  };

  return (
    <CrmSettingsCard
      title="Assignment rules"
      description="Choose who gets a new lead without an owner, for example from an import. The first rule that fits counts, so put the most important one on top."
      actions={
        readOnly ? null : (
          <Button type="button" size="sm" onClick={() => openForm(null)} disabled={!rulesQuery.data}>
            <Plus />
            Add rule
          </Button>
        )
      }
    >
      <FallbackOwnerField options={ownerOptions} isLoading={members.isLoading} readOnly={readOnly} />

      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}

      {rulesQuery.isLoadingError || members.isLoadingError ? null : isLoading ? (
        <RowsSkeleton />
      ) : rules.length === 0 ? (
        <p className="py-2 text-sm text-muted-foreground">
          No rules yet, so every new lead without an owner goes to the fallback owner.
          {readOnly ? "" : " Add a rule to share leads by source, campaign, city or service."}
        </p>
      ) : (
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
              members={members.members}
              onEdit={() => openForm(rule)}
              onDelete={() => setDeletingRule(rule)}
            />
          )}
        />
      )}

      <AnimatePresence>
        {isFormOpen ? (
          <AssignmentRuleFormSheet
            rule={editingRule}
            memberOptions={ownerOptions}
            onClose={() => setIsFormOpen(false)}
          />
        ) : null}
      </AnimatePresence>
      <DeleteAssignmentRuleDialog rule={deletingRule} onClose={() => setDeletingRule(null)} />
    </CrmSettingsCard>
  );
}
