import { DashboardNumbers } from "@/components/dashboard/DashboardNumbers";
import { NextShoots } from "@/components/dashboard/NextShoots";
import { ProjectsBehind } from "@/components/dashboard/ProjectsBehind";
import { TodaysWork } from "@/components/dashboard/TodaysWork";
import { PageContent } from "@/components/layout/PageContent";
import { DASHBOARD_ROW_CLASS } from "@/constants/dashboard/dashboard";

// The first page of the team portal: the numbers, how the work is going, what happens today and what needs you.
// Each part loads and fails on its own. The numbers come first, so only a screen reader gets the title
export function DashboardPage() {
  return (
    <PageContent>
      <h1 className="sr-only">Dashboard</h1>
      <DashboardNumbers />
      <TodaysWork />
      <div className={DASHBOARD_ROW_CLASS}>
        <ProjectsBehind />
        <NextShoots />
      </div>
    </PageContent>
  );
}
