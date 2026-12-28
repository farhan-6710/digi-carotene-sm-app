import { useState } from "react";

import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { PageLayout } from "@/components/layout/PageLayout";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { SettingSwitch } from "@/components/settings/SettingSwitch";
import { FadeIn } from "@/components/shared/FadeIn";
import { useTheme } from "@/providers/themeContext";
import { saveCompactSidebar, startsWithCompactSidebar } from "@/utils/settings/settingsPreferences";

// Settings → General: how the portal looks in this browser
export function GeneralSettingsPage() {
  const { isDarkMode, setDarkMode } = useTheme();
  const [isSidebarCompact, setIsSidebarCompact] = useState(startsWithCompactSidebar);

  const changeSidebar = (isOn) => {
    setIsSidebarCompact(isOn);
    saveCompactSidebar(isOn);
  };

  return (
    <PageLayout
      heading="Settings"
      description="Choose how the portal looks for you."
      tabs={<SettingsTabs activeId="general" />}
    >
      <FadeIn className="max-w-2xl">
        <CrmSettingsCard title="Appearance" description="This only changes the portal for you, on this device.">
          <div className="-my-3 divide-y">
            <SettingSwitch
              label="Dark mode"
              description="Light text on a dark background."
              checked={isDarkMode}
              onCheckedChange={setDarkMode}
            />
            <SettingSwitch
              label="Compact sidebar"
              description="Show only icons in the sidebar on a computer, from the next time you open the portal."
              checked={isSidebarCompact}
              onCheckedChange={changeSidebar}
            />
          </div>
        </CrmSettingsCard>
      </FadeIn>
    </PageLayout>
  );
}
