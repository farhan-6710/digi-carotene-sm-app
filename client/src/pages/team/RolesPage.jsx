import { PageLayout } from "@/components/layout/PageLayout";
import { SettingsTabs } from "@/components/settings/SettingsTabs";

// Settings → Roles: what each role may see and do. Only for admins
export function RolesPage() {
  return <PageLayout heading="Settings" description="What each role may see and do." tabs={<SettingsTabs activeId="roles" />} />;
}
