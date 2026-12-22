import { CrmSettingsContent } from "@/components/crm/settings/CrmSettingsContent";
import { CrmSection } from "@/components/crm/CrmSection";
import { CrmSettingsRail } from "@/components/crm/settings/CrmSettingsRail";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { useCrmSettingsSection } from "@/hooks/crm/useCrmSettingsSection";
import { useCrmConfig } from "@/providers/crmConfigContext";
import { usePermissions } from "@/hooks/shared/usePermissions";

/** CRM → Settings. Admins edit; Sales Managers read; everyone sets their own alerts. */
export function CrmSettingsPage() {
  const { picklists, isLoading, error, reload } = useCrmConfig();
  const { canCrm } = usePermissions();
  const { sections, activeId, select } = useCrmSettingsSection();
  const readOnly = canCrm("viewCrmSettings") && !canCrm("editCrmSettings");

  return (
    <CrmSection error={error} onRetry={() => void reload()}>
      {readOnly ? (
        <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          You can view CRM settings. Only admins can change them.
        </p>
      ) : null}
      {/* Never show editable defaults after a failed load: saving them would overwrite real settings. */}
      {error ? null : isLoading && picklists.length === 0 ? (
        <div className="grid min-w-0 gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          <CrmSettingsRail sections={sections} activeId={activeId} onSelect={select} />
          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <RowsSkeleton rows={5} />
          </section>
        </div>
      ) : (
        <div className="grid min-w-0 gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          <CrmSettingsRail sections={sections} activeId={activeId} onSelect={select} />
          <CrmSettingsContent sectionId={activeId} />
        </div>
      )}
    </CrmSection>
  );
}
