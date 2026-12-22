import { AssignmentRulesCard } from "@/components/crm/settings/AssignmentRulesCard";
import { FollowUpDefaultsCard } from "@/components/crm/settings/FollowUpDefaultsCard";
import { ImportSettingsCard } from "@/components/crm/settings/ImportSettingsCard";
import { PicklistEditorCard } from "@/components/crm/settings/PicklistEditorCard";
import { PipelineSettingsCard } from "@/components/crm/settings/PipelineSettingsCard";
import { SalesNotificationsCard } from "@/components/crm/settings/SalesNotificationsCard";
import { useCrmConfig } from "@/providers/crmConfigContext";
import { usePermissions } from "@/hooks/shared/usePermissions";

export function CrmSettingsContent({ sectionId }) {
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
