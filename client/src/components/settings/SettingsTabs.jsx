import { PageTabs } from "@/components/shared/PageTabs";
import {
  AUDIT_LOG_PATH,
  CONNECTED_ACCOUNTS_PATH,
  CRM_SETTINGS_PATH,
  GENERAL_SETTINGS_PATH,
  ORGANISATION_SETTINGS_PATH,
  ROLES_SETTINGS_PATH,
} from "@/constants/routes/settingsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";

// The tabs above the settings, only those that this role may open
export function SettingsTabs({ activeId }) {
  const { isAdmin, can } = usePermission();
  const tabs = [
    { id: "general", label: "General", to: GENERAL_SETTINGS_PATH, isShown: true },
    { id: "organisation", label: "Organisation", to: ORGANISATION_SETTINGS_PATH, isShown: isAdmin },
    { id: "roles", label: "Roles", to: ROLES_SETTINGS_PATH, isShown: isAdmin },
    { id: "crm", label: "CRM", to: CRM_SETTINGS_PATH, isShown: can("crmSettings.read") },
    {
      id: "connected-accounts",
      label: "Connected accounts",
      phoneLabel: "Accounts",
      to: CONNECTED_ACCOUNTS_PATH,
      isShown: can("results.read"),
    },
    { id: "audit-log", label: "Audit log", to: AUDIT_LOG_PATH, isShown: can("auditLog.read") },
  ].filter((tab) => tab.isShown);

  return <PageTabs label="Settings" items={tabs} activeId={activeId} />;
}
