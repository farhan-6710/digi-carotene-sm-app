import { format } from "date-fns";

import { DashboardNumbers } from "@/components/dashboard/DashboardNumbers";
import { ProjectsBehind } from "@/components/dashboard/ProjectsBehind";
import { PublishingComparison } from "@/components/dashboard/PublishingComparison";
import { TodaysWork } from "@/components/dashboard/TodaysWork";
import { PageLayout } from "@/components/layout/PageLayout";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// The first page of the team portal: how the agency is doing, what needs you, and what happens today.
// Admins and managers see the numbers first, everyone else their own work. Each part loads and fails on its own
export function DashboardPage() {
  const { role } = usePermissions();
  const { period, periodProps } = usePeriod();
  const isNumbersFirst = isAdminOrManagerRole(role);
  const numbers = <DashboardNumbers period={period} />;

  return (
    <PageLayout
      heading="Dashboard"
      description={format(new Date(), "EEEE, MMMM d")}
      actions={<PeriodPicker {...periodProps} label="Period of the numbers" size="default" />}
    >
      {isNumbersFirst ? numbers : null}
      <TodaysWork />
      {isNumbersFirst ? null : numbers}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <PublishingComparison />
        <ProjectsBehind />
      </div>
    </PageLayout>
  );
}
