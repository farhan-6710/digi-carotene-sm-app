import { format } from "date-fns";

import { DashboardNumbers } from "@/components/dashboard/DashboardNumbers";
import { NextShoots } from "@/components/dashboard/NextShoots";
import { ProjectsBehind } from "@/components/dashboard/ProjectsBehind";
import { TodaysWork } from "@/components/dashboard/TodaysWork";
import { PageLayout } from "@/components/layout/PageLayout";
import { DASHBOARD_ROW_CLASS } from "@/constants/dashboard/dashboard";
import { useSignedInPerson } from "@/hooks/layout/useSignedInPerson";
import { getGreeting } from "@/utils/dashboard/greeting";

// The first page of the team portal: the numbers, how the work is going, what happens today and what needs you.
// Each part loads and fails on its own
export function DashboardPage() {
  const { name } = useSignedInPerson();
  const [firstName] = name.split(" ");

  return (
    <PageLayout heading={`${getGreeting()}, ${firstName}`} description={format(new Date(), "EEEE, MMMM d")}>
      <DashboardNumbers />
      <TodaysWork />
      <div className={DASHBOARD_ROW_CLASS}>
        <ProjectsBehind />
        <NextShoots />
      </div>
    </PageLayout>
  );
}
