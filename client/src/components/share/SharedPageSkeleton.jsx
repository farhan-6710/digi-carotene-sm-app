import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";
import { PageContent } from "@/components/layout/PageContent";

// A shared page while it loads: the title, the numbers and the list shimmer
export function SharedPageSkeleton() {
  return (
    <PageContent>
      <LoadingSkeleton>
        <PageHeader heading="Name of the shared page" description="A line that says what this page is for" />
      </LoadingSkeleton>
      <StatsCards cards={[]} isLoading />
      <div className="raised-card px-5 py-2">
        <RowsSkeleton rows={6} />
      </div>
    </PageContent>
  );
}
