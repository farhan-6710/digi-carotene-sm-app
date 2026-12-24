import { PageContent } from "@/components/layout/PageContent";
import { BackLink } from "@/components/shared/BackLink";
import { KeyFacts } from "@/components/shared/KeyFacts";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";

// Only their shape is seen, never the words
const FACTS = ["Fact 1", "Fact 2", "Fact 3", "Fact 4"].map((label) => ({ label, value: "Its value", hint: "A short hint" }));

// The page of one record while it loads. The link back works already.
// hasPicture: a picture stands left of the name. hasNumbers: the page has a row of numbers above its lists
export function DetailPageSkeleton({ back, hasFacts = true, hasNumbers = false, hasPicture = false }) {
  const hasDetails = hasPicture || !hasNumbers;

  return (
    <PageContent className="@container">
      <div className="space-y-2">
        {back ? <BackLink {...back} /> : null}
        <LoadingSkeleton>
          <PageHeader
            picture={hasPicture ? <span className="block size-13" /> : null}
            heading="The name of the record"
            description={hasNumbers && !hasPicture ? undefined : "A line below the name"}
          />
        </LoadingSkeleton>
      </div>
      {hasFacts ? (
        <LoadingSkeleton>
          <KeyFacts facts={FACTS} />
        </LoadingSkeleton>
      ) : null}
      {hasNumbers ? <StatsCards cards={[]} isLoading /> : null}
      <div className={hasDetails ? "grid items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_20rem]" : undefined}>
        <div className="raised-card px-4 sm:px-5">
          <RowsSkeleton rows={6} />
        </div>
        {hasDetails ? (
          <div className="raised-card px-4 sm:px-5">
            <RowsSkeleton rows={4} />
          </div>
        ) : null}
      </div>
    </PageContent>
  );
}
