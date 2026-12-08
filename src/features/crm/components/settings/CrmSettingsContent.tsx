import { AssignmentRulesCard } from "@/features/crm/components/settings/AssignmentRulesCard";
import { FollowUpDefaultsCard } from "@/features/crm/components/settings/FollowUpDefaultsCard";
import { ImportSettingsCard } from "@/features/crm/components/settings/ImportSettingsCard";
import { PicklistEditorCard } from "@/features/crm/components/settings/PicklistEditorCard";
import { PipelineSettingsCard } from "@/features/crm/components/settings/PipelineSettingsCard";
import { SalesNotificationsCard } from "@/features/crm/components/settings/SalesNotificationsCard";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { CrmSettingsContentProps } from "@/features/crm/types/settingsComponents";
import { usePermissions } from "@/shared/hooks/usePermissions";

export function CrmSettingsContent({ sectionId }: CrmSettingsContentProps) {
  const { stages, settings } = useCrmConfig();
  const { canCrm } = usePermissions();
  const readOnly = !canCrm("editCrmSettings");

  if (sectionId === "import") return <ImportSettingsCard />;
  if (sectionId === "assignment") return <AssignmentRulesCard readOnly={readOnly} />;
  // Keys remount the drafts after a save so they show the saved values.
  if (sectionId === "pipeline") {
    return <PipelineSettingsCard key={JSON.stringify(stages)} readOnly={readOnly} />;
  }
  if (sectionId === "alerts") {
    return (
      <div className="space-y-4">
        {canCrm("viewCrmSettings") ? (
          <FollowUpDefaultsCard
            key={`${settings.follow_up_offset_days}:${settings.no_answer_nudge_attempts}:${settings.cold_after_days}`}
            readOnly={readOnly}
          />
        ) : null}
        <SalesNotificationsCard />
      </div>
    );
  }
  return <PicklistEditorCard key={sectionId} type={sectionId} readOnly={readOnly} />;
}
