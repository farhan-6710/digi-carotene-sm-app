import { CRM_PICKLIST_TYPES } from "@/features/crm/constants/crmSettings";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import { AssignmentRulesCard } from "@/features/settings/components/crm/AssignmentRulesCard";
import { FollowUpDefaultsCard } from "@/features/settings/components/crm/FollowUpDefaultsCard";
import { PicklistEditorCard } from "@/features/settings/components/crm/PicklistEditorCard";
import { PipelineSettingsCard } from "@/features/settings/components/crm/PipelineSettingsCard";
import type { CrmSettingsSectionProps } from "@/features/settings/types/components";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { TableLoadingState } from "@/shared/components/LoadingSpinner";

/** Settings → CRM (E7-S2). Admins edit; Sales Managers see it read-only. */
export function CrmSettingsPanel({ readOnly }: CrmSettingsSectionProps) {
  const { picklists, stages, settings, isLoading, error, reload } = useCrmConfig();

  if (isLoading && picklists.length === 0) return <TableLoadingState />;
  if (error) return <ErrorBanner message={error} onRetry={() => void reload()} />;

  return (
    <div className="space-y-6">
      {readOnly ? (
        <p className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          You can view CRM settings. Only admins can change them.
        </p>
      ) : null}
      {/* Keys remount the drafts after a save so they show the saved values. */}
      <PipelineSettingsCard key={JSON.stringify(stages)} readOnly={readOnly} />
      <AssignmentRulesCard readOnly={readOnly} />
      <FollowUpDefaultsCard
        key={`${settings.follow_up_offset_days}:${settings.no_answer_nudge_attempts}`}
        readOnly={readOnly}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        {CRM_PICKLIST_TYPES.map((type) => (
          <PicklistEditorCard key={type} type={type} readOnly={readOnly} />
        ))}
      </div>
    </div>
  );
}
