import { useSearchParams } from "react-router";

import { CRM_SETTINGS_SECTION_PARAM, CRM_SETTINGS_SECTIONS } from "@/features/crm/constants/settingsSections";
import type { CrmSettingsSectionId } from "@/features/crm/types/settingsTypes";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Active settings section, synced to `?section=`. Falls back to the first one the role can see. */
export function useCrmSettingsSection() {
  const { canCrm } = usePermissions();
  const [params, setParams] = useSearchParams();
  const sections = CRM_SETTINGS_SECTIONS.filter((section) => !section.access || canCrm(section.access));
  const requested = params.get(CRM_SETTINGS_SECTION_PARAM);
  const active = sections.find((section) => section.id === requested) ?? sections[0];

  return {
    sections,
    activeId: active.id,
    select: (id: CrmSettingsSectionId) => setParams({ [CRM_SETTINGS_SECTION_PARAM]: id }, { replace: true }),
  };
}
