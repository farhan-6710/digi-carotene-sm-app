import { AssignmentRulesCard } from "@/components/crm/settings/AssignmentRulesCard";
import { FollowUpDefaultsCard } from "@/components/crm/settings/FollowUpDefaultsCard";
import { ImportSettingsCard } from "@/components/crm/settings/ImportSettingsCard";
import { PicklistEditorCard } from "@/components/crm/settings/PicklistEditorCard";
import { PipelineSettingsCard } from "@/components/crm/settings/PipelineSettingsCard";
import { SalesNotificationsCard } from "@/components/crm/settings/SalesNotificationsCard";
import { usePermissions } from "@/hooks/shared/usePermissions";

// The section that is open. Every section without its own card is a picklist
export function CrmSettingsContent({ sectionId }) {
  const { canCrm } = usePermissions();
  const readOnly = !canCrm("editCrmSettings");

  if (sectionId === "import") return <ImportSettingsCard />;
  if (sectionId === "assignment") return <AssignmentRulesCard readOnly={readOnly} />;
  if (sectionId === "pipeline") return <PipelineSettingsCard readOnly={readOnly} />;
  if (sectionId === "alerts") {
    return (
      <div className="space-y-4">
        {canCrm("viewCrmSettings") ? <FollowUpDefaultsCard readOnly={readOnly} /> : null}
        <SalesNotificationsCard />
      </div>
    );
  }
  // key: another picklist starts with an empty field
  return <PicklistEditorCard key={sectionId} type={sectionId} readOnly={readOnly} />;
}
