import { Navigate, useSearchParams } from "react-router";

import { CrmConfigProvider } from "@/providers/CrmConfigProvider";
import { CRM_SETTINGS_PATH } from "@/constants/routes/crmRoutes";
import { AuditLogPanel } from "@/components/settings/AuditLogPanel";
import { SettingsSectionCard } from "@/components/settings/SettingsSectionCard";
import { SettingsTabNav } from "@/components/settings/SettingsTabNav";
import { SETTINGS_TAB_PARAM } from "@/constants/settings/settingsTabs";
import { useSettingsPreferences } from "@/hooks/settings/useSettingsPreferences";
import { useSettingsTab } from "@/hooks/settings/useSettingsTab";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { BRAND } from "@/constants/shared/brand";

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
