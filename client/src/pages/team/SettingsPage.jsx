import { useState } from "react";
import { Navigate, useSearchParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { AuditLogPanel } from "@/components/settings/AuditLogPanel";
import { SettingsSectionCard } from "@/components/settings/SettingsSectionCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { CRM_SETTINGS_PATH } from "@/constants/routes/crmRoutes";
import { settingsSections } from "@/constants/settings/settings";
import { DEFAULT_SETTINGS_TAB, SETTINGS_TAB_PARAM, SETTINGS_TABS } from "@/constants/settings/settingsTabs";
import { BRAND } from "@/constants/shared/brand";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { readSettings, saveSettings } from "@/utils/settings/settingsPreferences";

// Settings of the team portal: the switches of this browser, and the audit log for those who may see it
export function SettingsPage() {
  const { canCrm } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();
  const [settings, setSettings] = useState(readSettings);

  // The open tab is in the address. One that this role can't see opens General
  const requestedTab = searchParams.get(SETTINGS_TAB_PARAM);
  const tabs = SETTINGS_TABS.filter((tab) => tab.id !== "audit" || canCrm("viewAuditLog"));
  const activeTab = tabs.find((tab) => tab.id === requestedTab)?.id ?? DEFAULT_SETTINGS_TAB;

  const changeSetting = (id, isOn) => {
    const next = { ...settings, [id]: isOn };
    setSettings(next);
    saveSettings(next);
  };

  // Old links to the CRM settings
  if (requestedTab === "crm") return <Navigate to={CRM_SETTINGS_PATH} replace />;

  return (
    <PageContent>
      <PageHeader
        heading="Settings"
        description={`Manage notifications, appearance, and workflow preferences for the ${BRAND.name} team portal.`}
      />

      {tabs.length > 1 ? (
        <SegmentedControl
          label="Settings sections"
          items={tabs}
          value={activeTab}
          onChange={(tab) => setSearchParams({ [SETTINGS_TAB_PARAM]: tab }, { replace: true })}
        />
      ) : null}

      {activeTab === "general" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {settingsSections.map((section) => (
            <SettingsSectionCard key={section.id} section={section} settings={settings} onSettingChange={changeSetting} />
          ))}
        </div>
      ) : null}

      {activeTab === "audit" ? <AuditLogPanel /> : null}
    </PageContent>
  );
}
