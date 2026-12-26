import { Navigate } from "react-router";

import { PageLayout } from "@/components/layout/PageLayout";
import { AuditLogPanel } from "@/components/settings/AuditLogPanel";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { GENERAL_SETTINGS_PATH } from "@/constants/routes/settingsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";

// Settings → Audit log, for those who may see it. Everyone else gets the general settings
export function AuditLogPage() {
  const { canCrm } = usePermissions();
  if (!canCrm("viewAuditLog")) return <Navigate to={GENERAL_SETTINGS_PATH} replace />;

  return (
    <PageLayout
      heading="Settings"
      description="Who changed what. Kept for 2 years."
      tabs={<SettingsTabs activeId="audit-log" />}
    >
      <AuditLogPanel />
    </PageLayout>
  );
}
