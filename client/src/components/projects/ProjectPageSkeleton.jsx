import { PageContent } from "@/components/layout/PageContent";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { BackLink } from "@/components/shared/BackLink";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";

// Only its shape is seen, never its words
const SAMPLE_PROJECT = {
  clients: { client_name: "Name of client" },
  team_members: { member_name: "Name of manager" },
  is_active: true,
  start_date: "2026-01-01",
  created_at: "2026-01-01",
};

// The page of a project while it loads: the link back works, the facts, the numbers and the list shimmer
export function ProjectPageSkeleton({ back }) {
  return (
    <PageContent>
      <div className="space-y-2">
        <BackLink {...back} />
        <LoadingSkeleton>
          <PageHeader heading="Name of the project" />
        </LoadingSkeleton>
      </div>
      <LoadingSkeleton>
        <ProjectFacts project={SAMPLE_PROJECT} />
      </LoadingSkeleton>
      <StatsCards cards={[]} isLoading />
      <div className="rounded-xl border bg-card px-6 py-2">
        <RowsSkeleton rows={5} />
      </div>
    </PageContent>
  );
}
