import { Briefcase, Building2, CalendarClock, ClipboardList, Columns3, MapPin, Megaphone, Route, Upload, XCircle } from "lucide-react";
import { Navigate, useSearchParams } from "react-router";

import { CrmSettingsContent } from "@/components/crm-settings/CrmSettingsContent";
import { CrmSettingsMenu } from "@/components/crm-settings/CrmSettingsMenu";
import { PageLayout } from "@/components/layout/PageLayout";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { GENERAL_SETTINGS_PATH } from "@/constants/routes/settingsRoutes";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { usePermission } from "@/hooks/shared/usePermission";
import { cn } from "@/lib/utils";

const SECTION_PARAM = "section";

// The sections of the CRM settings, and the permission to see each
const SETTINGS_SECTIONS = [
  { id: "pipeline", label: "Pipeline stages", Icon: Columns3, permission: "crmSettings.read" },
  { id: "source", label: "Lead sources", Icon: Megaphone, permission: "crmSettings.read" },
  { id: "lost_reason", label: "Lost reasons", Icon: XCircle, permission: "crmSettings.read" },
  { id: "service", label: "Services", Icon: Briefcase, permission: "crmSettings.read" },
  { id: "industry", label: "Industries", Icon: Building2, permission: "crmSettings.read" },
  { id: "city", label: "Cities", Icon: MapPin, permission: "crmSettings.read" },
  { id: "assignment", label: "Assignment rules", Icon: Route, permission: "crmSettings.read" },
  { id: "alerts", label: "Follow-up defaults", Icon: CalendarClock, permission: "crmSettings.read" },
  { id: "form", label: "Intake form", Icon: ClipboardList, permission: "crmSettings.read" },
  { id: "import", label: "Import", Icon: Upload, permission: "leads.import" },
];

// Settings → CRM. Who may only read them sees the same without buttons to save
export function CrmSettingsPage() {
  const { can } = usePermission();
  const { hasSettings, isLoading, error, reload } = useCrmSettings();
  const isReadOnly = can("crmSettings.read") && !can("crmSettings.update");

  // The address holds the open section. Without one, open the first that this role may see
  const [searchParams, setSearchParams] = useSearchParams();
  const sections = SETTINGS_SECTIONS.filter((section) => can(section.permission));
  const openSection =
    sections.find((section) => section.id === searchParams.get(SECTION_PARAM)) ?? sections[0];

  // A role that may see none of them, from an old link
  if (!openSection) return <Navigate to={GENERAL_SETTINGS_PATH} replace />;

  return (
    <PageLayout
      heading="Settings"
      description="Set up the stages, choices and follow-ups your sales team works with."
      tabs={<SettingsTabs activeId="crm" />}
      error={error}
      onRetry={() => void reload()}
    >
      {isReadOnly ? (
        <FadeIn as="p" kind="heading" className="text-muted-foreground">
          You can look at these settings, but not change them.
        </FadeIn>
      ) : null}

      {/* Without the real settings, show no form: saving the defaults would overwrite the real ones */}
      {isLoading || hasSettings ? (
        <div className={cn("grid min-w-0 content-start gap-4", sections.length > 1 && "lg:grid-cols-[13rem_minmax(0,1fr)]")}>
          {sections.length > 1 ? (
            <CrmSettingsMenu
              sections={sections}
              activeId={openSection.id}
              onSelect={(id) => setSearchParams({ [SECTION_PARAM]: id }, { replace: true })}
            />
          ) : null}
          {isLoading ? (
            <section className="card-surface p-4 sm:p-5">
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
