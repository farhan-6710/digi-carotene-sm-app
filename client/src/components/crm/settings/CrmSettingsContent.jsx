import { useState } from "react";

import { AssignmentRulesCard } from "@/components/crm/settings/AssignmentRulesCard";
import { FollowUpDefaultsCard } from "@/components/crm/settings/FollowUpDefaultsCard";
import { ImportSettingsCard } from "@/components/crm/settings/ImportSettingsCard";
import { PicklistEditorCard } from "@/components/crm/settings/PicklistEditorCard";
import { PipelineSettingsCard } from "@/components/crm/settings/PipelineSettingsCard";
import { SalesNotificationsCard } from "@/components/crm/settings/SalesNotificationsCard";
import { AskBeforeLeaving } from "@/components/shared/AskBeforeLeaving";
import { FadeIn } from "@/components/shared/FadeIn";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { hasChangedDefaults } from "@/utils/crm/crmSettingsUtils";

// The section that is open. Every section without its own card is a picklist.
// What is typed but not saved lives here, so it is still there after a look at another section
export function CrmSettingsContent({ sectionId }) {
  const { canCrm } = usePermissions();
  const readOnly = !canCrm("editCrmSettings");
  const { settings, stages } = useCrmConfig();
  const [stagesDraft, setStagesDraft] = useState(null); // null means that nothing was changed
  const [defaultsDraft, setDefaultsDraft] = useState({}); // only the changed fields, as they were typed

  const hasChangedStages = stagesDraft !== null && JSON.stringify(stagesDraft) !== JSON.stringify(stages);
  const hasUnsavedDefaults = hasChangedDefaults(defaultsDraft, settings);

  function renderSection() {
    if (sectionId === "import") return <ImportSettingsCard />;
    if (sectionId === "assignment") return <AssignmentRulesCard readOnly={readOnly} />;
    if (sectionId === "pipeline") {
      return (
        <PipelineSettingsCard
          readOnly={readOnly}
          stages={stagesDraft ?? stages}
          hasUnsavedChanges={hasChangedStages}
          onChange={setStagesDraft}
        />
      );
    }
    if (sectionId === "alerts") {
      return (
        <div className="space-y-4">
          <SalesNotificationsCard />
          {canCrm("viewCrmSettings") ? (
            <FollowUpDefaultsCard
              readOnly={readOnly}
              draft={defaultsDraft}
              hasUnsavedChanges={hasUnsavedDefaults}
              onChange={setDefaultsDraft}
            />
          ) : null}
        </div>
      );
    }
    // key: another picklist starts with an empty field
    return <PicklistEditorCard key={sectionId} type={sectionId} readOnly={readOnly} />;
  }

  return (
    <FadeIn className="min-w-0">
      <TabFadeIn tab={sectionId}>{renderSection()}</TabFadeIn>
      <AskBeforeLeaving hasUnsavedChanges={hasChangedStages || hasUnsavedDefaults} />
    </FadeIn>
  );
}
