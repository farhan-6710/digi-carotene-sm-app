import { useState } from "react";

import { AssignmentRulesCard } from "@/components/crm-settings/AssignmentRulesCard";
import { FollowUpDefaultsCard } from "@/components/crm-settings/FollowUpDefaultsCard";
import { ImportSettingsCard } from "@/components/crm-settings/ImportSettingsCard";
import { IntakeFormCard } from "@/components/crm-settings/IntakeFormCard";
import { PicklistEditorCard } from "@/components/crm-settings/PicklistEditorCard";
import { PipelineSettingsCard } from "@/components/crm-settings/PipelineSettingsCard";
import { AskBeforeLeaving } from "@/components/shared/AskBeforeLeaving";
import { FadeIn } from "@/components/shared/FadeIn";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { usePermission } from "@/hooks/shared/usePermission";
import { hasChangedDefaults } from "@/utils/crm-settings/followUpDefaults";

// The section that is open. Every section without its own card is a picklist.
// What is typed but not saved lives here, so it is still there after a look at another section
export function CrmSettingsContent({ sectionId }) {
  const { can } = usePermission();
  const readOnly = !can("crmSettings.update");
  const { settings, stages } = useCrmSettings();
  const [stagesDraft, setStagesDraft] = useState(null); // null means that nothing was changed
  const [defaultsDraft, setDefaultsDraft] = useState({}); // only the changed fields, as they were typed

  const hasChangedStages = stagesDraft !== null && JSON.stringify(stagesDraft) !== JSON.stringify(stages);
  const hasUnsavedDefaults = hasChangedDefaults(defaultsDraft, settings);

  function renderSection() {
    if (sectionId === "import") return <ImportSettingsCard />;
    if (sectionId === "form") return <IntakeFormCard readOnly={readOnly} />;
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
        <FollowUpDefaultsCard
          readOnly={readOnly}
          draft={defaultsDraft}
          hasUnsavedChanges={hasUnsavedDefaults}
          onChange={setDefaultsDraft}
        />
      );
    }
    // key: another picklist starts with an empty field
    return <PicklistEditorCard key={sectionId} type={sectionId} readOnly={readOnly} />;
  }

  return (
    <FadeIn className="min-w-0">
      <FadeInOnChange tab={sectionId}>{renderSection()}</FadeInOnChange>
      <AskBeforeLeaving hasUnsavedChanges={hasChangedStages || hasUnsavedDefaults} />
    </FadeIn>
  );
}
