import { DashboardNumbers } from "@/components/dashboard/DashboardNumbers";
import { NextShoots } from "@/components/dashboard/NextShoots";
import { ProjectsBehind } from "@/components/dashboard/ProjectsBehind";
import { TodaysWork } from "@/components/dashboard/TodaysWork";
import { PageLayout } from "@/components/layout/PageLayout";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { DASHBOARD_ROW_CLASS } from "@/constants/dashboard/dashboard";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// The first page of the team portal: the numbers, how the work is going, what happens today and what needs you.
// Each part loads and fails on its own. The period is only for the numbers, and only admins and managers have numbers
// that depend on it
export function DashboardPage() {
  const { role } = usePermissions();
  const { period, range, periodProps } = usePeriod();

  return (
    <PageLayout
      heading="Dashboard"
      description="How the work is going, what happens today and what needs you."
      actions={isAdminOrManagerRole(role) ? <PeriodPicker {...periodProps} label="Period of the numbers" size="default" /> : null}
    >
      <DashboardNumbers period={period} range={range} />
      <TodaysWork />
      <div className={DASHBOARD_ROW_CLASS}>
        <ProjectsBehind />
        <NextShoots />
      </div>
    </PageLayout>
  );
}
