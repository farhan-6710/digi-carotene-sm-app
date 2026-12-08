import { Navigate, useSearchParams } from "react-router";

import { CrmConfigProvider } from "@/features/crm/providers/CrmConfigProvider";
import { CRM_SETTINGS_PATH } from "@/features/crm/constants/routes";
import { AuditLogPanel } from "@/features/settings/components/audit/AuditLogPanel";
import { SettingsSectionCard } from "@/features/settings/components/SettingsSectionCard";
import { SettingsTabNav } from "@/features/settings/components/SettingsTabNav";
import { SETTINGS_TAB_PARAM } from "@/features/settings/constants/settingsTabs";
import { useSettingsPreferences } from "@/features/settings/hooks/useSettingsPreferences";
import { useSettingsTab } from "@/features/settings/hooks/useSettingsTab";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { BRAND } from "@/shared/constants/brand";

export function SettingsPage() {
  const { sections, isToggleEnabled, setToggleEnabled } =
    useSettingsPreferences();
  const { tabs, activeTab, setActiveTab } = useSettingsTab();
  const [searchParams] = useSearchParams();
  if (searchParams.get(SETTINGS_TAB_PARAM) === "crm") {
    return <Navigate to={CRM_SETTINGS_PATH} replace />;
  }

  return (
    <PageContent>
      <PageHeader
        heading="Settings"
        description={`Manage notifications, appearance, and workflow preferences for the ${BRAND.name} team portal.`}
      />

      <SettingsTabNav tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === "general" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {sections.map((section) => (
            <SettingsSectionCard
              key={section.id}
              section={section}
              isToggleEnabled={isToggleEnabled}
              onToggleChange={setToggleEnabled}
            />
          ))}
        </div>
      ) : null}

      {activeTab === "audit" ? (
        <CrmConfigProvider>
          <AuditLogPanel />
        </CrmConfigProvider>
      ) : null}
    </PageContent>
  );
}
