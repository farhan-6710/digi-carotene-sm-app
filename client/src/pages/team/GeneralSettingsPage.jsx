import { useState } from "react";

import { PageLayout } from "@/components/layout/PageLayout";
import { SettingsSectionCard } from "@/components/settings/SettingsSectionCard";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { settingsSections } from "@/constants/settings/settings";
import { BRAND } from "@/constants/shared/brand";
import { readSettings, saveSettings } from "@/utils/settings/settingsPreferences";

// Settings → General: the switches of this browser
export function GeneralSettingsPage() {
  const [settings, setSettings] = useState(readSettings);

  const changeSetting = (id, isOn) => {
    const next = { ...settings, [id]: isOn };
    setSettings(next);
    saveSettings(next);
  };

  return (
    <PageLayout
      heading="Settings"
      description={`Manage notifications, appearance, and workflow preferences for the ${BRAND.name} team portal.`}
      tabs={<SettingsTabs activeId="general" />}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {settingsSections.map((section) => (
          <SettingsSectionCard key={section.id} section={section} settings={settings} onSettingChange={changeSetting} />
        ))}
      </div>
    </PageLayout>
  );
}
