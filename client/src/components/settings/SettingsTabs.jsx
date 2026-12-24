import { PageTabs } from "@/components/shared/PageTabs";
import {
  AUDIT_LOG_PATH,
  CONNECTED_ACCOUNTS_PATH,
  CRM_SETTINGS_PATH,
  GENERAL_SETTINGS_PATH,
} from "@/constants/routes/settingsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";

// The tabs above the settings, only those that this role may open
export function SettingsTabs({ activeId }) {
  const { can, canCrm } = usePermissions();
  const tabs = [
    { id: "general", label: "General", to: GENERAL_SETTINGS_PATH, isShown: true },
    { id: "crm", label: "CRM", to: CRM_SETTINGS_PATH, isShown: canCrm("viewCrmSettings") },
    {
      id: "connected-accounts",
      label: "Connected accounts",
      to: CONNECTED_ACCOUNTS_PATH,
      isShown: can("projects.read"),
    },
    { id: "audit-log", label: "Audit log", to: AUDIT_LOG_PATH, isShown: canCrm("viewAuditLog") },
  ].filter((tab) => tab.isShown);

  return <PageTabs label="Settings" items={tabs} activeId={activeId} />;
}
