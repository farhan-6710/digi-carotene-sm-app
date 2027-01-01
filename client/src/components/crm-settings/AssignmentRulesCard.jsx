import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

import { AssignmentRuleFormSheet } from "@/components/crm-settings/AssignmentRuleFormSheet";
import { AssignmentRulesList } from "@/components/crm-settings/AssignmentRulesList";
import { SettingsCard } from "@/components/settings/SettingsCard";
import { DeleteAssignmentRuleDialog } from "@/components/crm-settings/DeleteAssignmentRuleDialog";
import { FallbackOwnerField } from "@/components/crm-settings/FallbackOwnerField";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { fetchAssignmentRules } from "@/services/crm-settings/assignmentRulesService";

// Who gets a new lead: the rules in the order they are checked, and the owner when none matches
export function AssignmentRulesCard({ readOnly }) {
  const [form, setForm] = useState(null); // { rule } while the form is open, rule: null adds one
  const [deletingRule, setDeletingRule] = useState(null);
  const members = useCrmMembers();

  // Fetch the rules using the assignment rules API
  const rulesQuery = useQuery({ queryKey: QUERY_KEYS.ASSIGNMENT_RULES, queryFn: fetchAssignmentRules });
  const error = rulesQuery.error?.message ?? members.error;

  const ownerOptions = members.owners.map((member) => ({
    value: member.id,
    label: member.on_leave ? `${member.member_name} (on leave)` : member.member_name,
  }));

  const reload = () => {
    void rulesQuery.refetch();
    void members.reload();
  };

  return (
    <SettingsCard
      title="Assignment rules"
      description="Choose who gets a new lead without an owner, for example from an import. The first rule that fits counts, so put the most important one on top."
      actions={
        readOnly ? null : (
          <Button type="button" variant="accent" size="sm" onClick={() => setForm({ rule: null })} disabled={!rulesQuery.data}>
            <Plus />
            Add rule
          </Button>
        )
      }
    >
      <FallbackOwnerField options={ownerOptions} isLoading={members.isLoading} readOnly={readOnly} />

      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}

      {rulesQuery.isLoadingError || members.isLoadingError ? null : (
        <AssignmentRulesList
          rules={rulesQuery.data ?? []}
          members={members.members}
          isLoading={rulesQuery.isPending || members.isLoading}
          readOnly={readOnly}
          onEdit={(rule) => setForm({ rule })}
          onDelete={setDeletingRule}
        />
      )}

      <AnimatePresence>
        {form ? (
          <AssignmentRuleFormSheet rule={form.rule} memberOptions={ownerOptions} onClose={() => setForm(null)} />
        ) : null}
      </AnimatePresence>
      <DeleteAssignmentRuleDialog rule={deletingRule} onClose={() => setDeletingRule(null)} />
    </SettingsCard>
  );
}
