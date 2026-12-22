import { useSearchParams } from "react-router";

import { CrmSection } from "@/components/crm/CrmSection";
import { CrmSettingsContent } from "@/components/crm/settings/CrmSettingsContent";
import { CrmSettingsMenu } from "@/components/crm/settings/CrmSettingsMenu";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { CRM_SETTINGS_SECTION_PARAM, CRM_SETTINGS_SECTIONS } from "@/constants/crm/settingsSections";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { usePermissions } from "@/hooks/shared/usePermissions";

// CRM → Settings. Admins edit, sales managers read, and everyone sets their own alerts
export function CrmSettingsPage() {
  const { canCrm } = usePermissions();
  const { hasSettings, isLoading, error, reload } = useCrmConfig();
  const isReadOnly = canCrm("viewCrmSettings") && !canCrm("editCrmSettings");

  // The address holds the open section. Without one, open the first that this role may see
  const [searchParams, setSearchParams] = useSearchParams();
  const sections = CRM_SETTINGS_SECTIONS.filter((section) => !section.access || canCrm(section.access));
  const openSection =
    sections.find((section) => section.id === searchParams.get(CRM_SETTINGS_SECTION_PARAM)) ?? sections[0];

  return (
    <CrmSection error={error} onRetry={() => void reload()}>
      {isReadOnly ? (
        <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          You can view CRM settings. Only admins can change them.
        </p>
      ) : null}

      {/* Without the real settings, show no form: saving the defaults would overwrite the real ones */}
      {isLoading || hasSettings ? (
        <div className="grid min-w-0 gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          <CrmSettingsMenu
            sections={sections}
            activeId={openSection.id}
            onSelect={(id) => setSearchParams({ [CRM_SETTINGS_SECTION_PARAM]: id }, { replace: true })}
          />
          {isLoading ? (
            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
              <RowsSkeleton rows={5} />
            </section>
          ) : (
            <CrmSettingsContent sectionId={openSection.id} />
          )}
        </div>
      ) : null}
    </CrmSection>
  );
}
