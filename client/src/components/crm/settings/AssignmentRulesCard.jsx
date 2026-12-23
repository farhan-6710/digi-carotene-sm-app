import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { AssignmentRuleFormDialog } from "@/components/crm/settings/AssignmentRuleFormDialog";
import { AssignmentRuleRow } from "@/components/crm/settings/AssignmentRuleRow";
import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { DeleteAssignmentRuleDialog } from "@/components/crm/settings/DeleteAssignmentRuleDialog";
import { FallbackOwnerField } from "@/components/crm/settings/FallbackOwnerField";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { fetchAssignmentRules } from "@/services/crm/assignmentRulesService";

// Who gets a new lead: the rules in the order they are checked, and the owner when none matches
export function AssignmentRulesCard({ readOnly }) {
  const [editingRule, setEditingRule] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingRule, setDeletingRule] = useState(null);
  const members = useCrmMembers();

  // Fetch the rules using the assignment rules API
  const rulesQuery = useQuery({ queryKey: QUERY_KEYS.ASSIGNMENT_RULES, queryFn: fetchAssignmentRules });
  const rules = rulesQuery.data ?? [];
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
      description="Auto-assign imported and API leads. Rules run in priority order; the first match wins. If nothing matches, the fallback owner gets the lead."
      actions={
        readOnly ? null : (
          <Button type="button" onClick={() => openForm(null)} disabled={!rulesQuery.data}>
            <Plus className="mr-1 size-4" />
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
          No rules yet — every unassigned lead goes to the fallback owner.
          {readOnly ? "" : " Click “Add rule” to route leads by source, campaign, city or service."}
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {rules.map((rule) => (
            <AssignmentRuleRow
              key={rule.id}
              rule={rule}
              readOnly={readOnly}
              members={members.members}
              onEdit={() => openForm(rule)}
              onDelete={() => setDeletingRule(rule)}
            />
          ))}
        </ul>
      )}

      {readOnly ? null : (
        <AssignmentRuleFormDialog
          rule={editingRule}
          newPriority={Math.max(0, ...rules.map((rule) => rule.priority)) + 1}
          memberOptions={ownerOptions}
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
        />
      )}
      <DeleteAssignmentRuleDialog rule={deletingRule} onClose={() => setDeletingRule(null)} />
    </CrmSettingsCard>
  );
}
