import { CrmTabsNav } from "@/features/crm/components/CrmTabsNav";
import { CrmSettingsContent } from "@/features/crm/components/settings/CrmSettingsContent";
import { CrmSettingsRail } from "@/features/crm/components/settings/CrmSettingsRail";
import { useCrmSettingsSection } from "@/features/crm/hooks/useCrmSettingsSection";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import { TableLoadingState } from "@/shared/components/LoadingSpinner";
import { PageShell } from "@/shared/components/PageShell";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** CRM → Settings. Admins edit; Sales Managers read; everyone sets their own alerts. */
export function CrmSettingsPage() {
  const { picklists, isLoading, error, reload } = useCrmConfig();
  const { canCrm } = usePermissions();
  const { sections, activeId, select } = useCrmSettingsSection();
  const readOnly = canCrm("viewCrmSettings") && !canCrm("editCrmSettings");

  return (
    <PageShell
      heading="CRM settings"
      description={readOnly ? "You can view CRM settings. Only admins can change them." : "Shape the CRM around how you sell."}
      error={error}
      onRetry={() => void reload()}
    >
      <CrmTabsNav />
      {/* Never show editable defaults after a failed load: saving them would overwrite real settings. */}
      {error ? null : isLoading && picklists.length === 0 ? (
        <TableLoadingState />
      ) : (
        <div className="grid min-w-0 gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          <CrmSettingsRail sections={sections} activeId={activeId} onSelect={select} />
          <CrmSettingsContent sectionId={activeId} />
        </div>
      )}
    </PageShell>
  );
}
