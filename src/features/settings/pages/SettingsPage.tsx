import { CrmConfigProvider } from "@/features/crm/providers/CrmConfigProvider";
import { AuditLogPanel } from "@/features/settings/components/audit/AuditLogPanel";
import { CrmSettingsPanel } from "@/features/settings/components/crm/CrmSettingsPanel";
import { SalesNotificationsCard } from "@/features/settings/components/SalesNotificationsCard";
import { SettingsSectionCard } from "@/features/settings/components/SettingsSectionCard";
import { SettingsTabNav } from "@/features/settings/components/SettingsTabNav";
import { useSettingsPreferences } from "@/features/settings/hooks/useSettingsPreferences";
import { useSettingsTab } from "@/features/settings/hooks/useSettingsTab";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { BRAND } from "@/shared/constants/brand";
import { usePermissions } from "@/shared/hooks/usePermissions";

export function SettingsPage() {
  const { sections, isToggleEnabled, setToggleEnabled } =
    useSettingsPreferences();
  const { tabs, activeTab, setActiveTab } = useSettingsTab();
  const { can, canCrm } = usePermissions();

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
          {can("crm.read") ? <SalesNotificationsCard /> : null}
        </div>
      ) : null}

      {activeTab === "crm" ? (
        <CrmConfigProvider>
          <CrmSettingsPanel readOnly={!canCrm("editCrmSettings")} />
        </CrmConfigProvider>
      ) : null}

      {activeTab === "audit" ? (
        <CrmConfigProvider>
          <AuditLogPanel />
        </CrmConfigProvider>
      ) : null}
    </PageContent>
  );
}
