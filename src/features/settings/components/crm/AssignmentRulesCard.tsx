import { Plus } from "lucide-react";
import { useState } from "react";

import type { AssignmentRule } from "@/features/crm/types/settingsTypes";
import { AssignmentRuleDialog } from "@/features/settings/components/crm/AssignmentRuleDialog";
import { AssignmentRuleRow } from "@/features/settings/components/crm/AssignmentRuleRow";
import { CrmSettingsCard } from "@/features/settings/components/crm/CrmSettingsCard";
import { useAssignmentRuleDialog } from "@/features/settings/hooks/useAssignmentRuleDialog";
import { useAssignmentRules } from "@/features/settings/hooks/useAssignmentRules";
import { useLeadOwnerOptions } from "@/features/settings/hooks/useLeadOwnerOptions";
import type { CrmSettingsSectionProps } from "@/features/settings/types/components";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { TableLoadingState } from "@/shared/components/LoadingSpinner";
import { Button } from "@/shared/ui/button";
import { ComboBox } from "@/shared/components/ComboBox";

export function AssignmentRulesCard({ readOnly }: CrmSettingsSectionProps) {
  const rules = useAssignmentRules();
  const owners = useLeadOwnerOptions();
  const ruleDialog = useAssignmentRuleDialog({ rules: rules.rules, reload: rules.reload });
  const [toDelete, setToDelete] = useState<AssignmentRule | null>(null);
  const error = rules.error ?? owners.error;

  return (
    <CrmSettingsCard
      title="Assignment rules"
      description="Auto-assign imported and API leads. Rules run in priority order; the first match wins. If nothing matches, the fallback owner gets the lead."
      actions={
        readOnly ? null : (
          <Button type="button" onClick={ruleDialog.openAdd} disabled={rules.isLoading}>
            <Plus className="mr-1 size-4" />
            Add rule
          </Button>
        )
      }
    >
      <div className="mb-4 max-w-sm space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Fallback owner *</span>
        <ComboBox
          value={rules.fallbackOwnerId ?? ""}
          onChange={(next) => next && void rules.setFallbackOwner(next)}
          options={owners.options}
          isLoading={owners.isLoading}
          disabled={readOnly || rules.isSaving}
          mode="value"
          placeholder="Select fallback owner"
          listTitle="Select fallback owner"
        />
        {!rules.fallbackOwnerId ? (
          <p className="text-xs text-amber-700 dark:text-amber-300">
            Not set — unmatched leads go to the first admin until you pick one.
          </p>
        ) : null}
      </div>

      {rules.isLoading ? <TableLoadingState minHeight={120} /> : null}
      {!rules.isLoading && error ? (
        <ErrorBanner
          message={error}
          onRetry={() => void Promise.all([rules.reload(), owners.reload()])}
        />
      ) : null}
      {!rules.isLoading && !error && rules.rules.length === 0 ? (
        <p className="py-2 text-sm text-muted-foreground">
          No rules yet — every unassigned lead goes to the fallback owner.
          {readOnly ? "" : " Click “Add rule” to route leads by source, campaign, city or service."}
        </p>
      ) : null}
      {!rules.isLoading && !error && rules.rules.length > 0 ? (
        <ul className="divide-y divide-border">
          {rules.rules.map((rule) => (
            <AssignmentRuleRow
              key={rule.id}
              rule={rule}
              readOnly={readOnly}
              disabled={rules.isSaving}
              memberName={owners.memberName}
              onEdit={() => ruleDialog.openEdit(rule)}
              onDelete={() => setToDelete(rule)}
              onSetActive={(active) => void rules.setActive(rule, active)}
            />
          ))}
        </ul>
      ) : null}

      {readOnly ? null : (
        <AssignmentRuleDialog {...ruleDialog.dialog} memberOptions={owners.options} />
      )}
      <ConfirmationModal
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete assignment rule?"
        description={`"${toDelete?.name ?? ""}" will stop routing leads. Existing owners are not changed.`}
        confirmLabel="Delete rule"
        confirmVariant="destructive"
        loading={rules.isSaving}
        onConfirm={async () => {
          if (toDelete) await rules.remove(toDelete);
          setToDelete(null);
        }}
      />
    </CrmSettingsCard>
  );
}
