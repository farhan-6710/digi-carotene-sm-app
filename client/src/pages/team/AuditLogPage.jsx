import { PageLayout } from "@/components/layout/PageLayout";
import { AuditLogPanel } from "@/components/settings/AuditLogPanel";
import { SettingsTabs } from "@/components/settings/SettingsTabs";

// Settings → Audit log. The route opens it only with auditLog.read
export function AuditLogPage() {
  return (
    <PageLayout
      heading="Settings"
      description="See who changed your leads and clients, and when. You can look back 2 years."
      tabs={<SettingsTabs activeId="audit-log" />}
    >
      <AuditLogPanel />
    </PageLayout>
  );
}
