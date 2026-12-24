import { Navigate, useSearchParams } from "react-router";

import { CrmSettingsContent } from "@/components/crm/settings/CrmSettingsContent";
import { CrmSettingsMenu } from "@/components/crm/settings/CrmSettingsMenu";
import { PageLayout } from "@/components/layout/PageLayout";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { CRM_SETTINGS_SECTION_PARAM, CRM_SETTINGS_SECTIONS } from "@/constants/crm/settingsSections";
import { GENERAL_SETTINGS_PATH } from "@/constants/routes/settingsRoutes";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { cn } from "@/lib/utils";

// Settings → CRM. Admins edit and sales managers read
export function CrmSettingsPage() {
  const { canCrm } = usePermissions();
  const { hasSettings, isLoading, error, reload } = useCrmConfig();
  const isReadOnly = canCrm("viewCrmSettings") && !canCrm("editCrmSettings");

  // The address holds the open section. Without one, open the first that this role may see
  const [searchParams, setSearchParams] = useSearchParams();
  const sections = CRM_SETTINGS_SECTIONS.filter((section) => canCrm(section.access));
  const openSection =
    sections.find((section) => section.id === searchParams.get(CRM_SETTINGS_SECTION_PARAM)) ?? sections[0];

  // A role that may see none of them, from an old link
  if (!openSection) return <Navigate to={GENERAL_SETTINGS_PATH} replace />;

  return (
    <PageLayout
      heading="Settings"
      description="How the CRM works for your sales team."
      tabs={<SettingsTabs activeId="crm" />}
      error={error}
      onRetry={() => void reload()}
    >
      {isReadOnly ? (
        <FadeIn as="p" kind="heading" className="text-muted-foreground">
          Only an admin can change these settings. You can import leads.
        </FadeIn>
      ) : null}

      {/* Without the real settings, show no form: saving the defaults would overwrite the real ones.
          At least as high as the screen: a short section must not scroll the page back and move the menu */}
      {isLoading || hasSettings ? (
        <div className={cn("grid min-w-0 content-start gap-4", sections.length > 1 && "lg:grid-cols-[13rem_minmax(0,1fr)]")}>
          {sections.length > 1 ? (
            <CrmSettingsMenu
              sections={sections}
              activeId={openSection.id}
              onSelect={(id) => setSearchParams({ [CRM_SETTINGS_SECTION_PARAM]: id }, { replace: true })}
            />
          ) : null}
          {isLoading ? (
            <section className="raised-card p-4 sm:p-5">
              <RowsSkeleton rows={5} />
            </section>
          ) : (
            <CrmSettingsContent sectionId={openSection.id} />
          )}
        </div>
      ) : null}
    </PageLayout>
  );
}
