import { PageContent } from "@/components/layout/PageContent";
import { FadeIn } from "@/components/shared/FadeIn";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { BackLink } from "@/components/shared/BackLink";
import { RecordColumns } from "@/components/shared/RecordColumns";
import { RecordHero } from "@/components/shared/RecordHero";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { StepsBar } from "@/components/shared/StepsBar";
import { useIsSamePage } from "@/hooks/shared/useIsSamePage";

// Only their shape is seen, never the words
const STEPS = ["Step 1", "Step 2", "Step 3", "Step 4"];

// The page of one record while it loads: the top card, the work and the facts. The link back works already.
// hasPicture: a picture stands left of the name. hasSide: there is a column with facts on the right
export function DetailPageSkeleton({ back, hasPicture = false, hasSide = true }) {
  // From one record to the next the link back stays
  const isSameBackLink = useIsSamePage(back?.label);
  const work = (
    <div className="raised-card px-4 sm:px-5">
      <RowsSkeleton rows={6} />
    </div>
  );
  const facts = (
    <div className="raised-card px-4 sm:px-5">
      <RowsSkeleton rows={4} />
    </div>
  );

  return (
    <PageContent className="space-y-5">
      <div className="space-y-3">
        {back ? (
          <FadeIn kind="heading" isStill={isSameBackLink}>
            <BackLink {...back} />
          </FadeIn>
        ) : null}
        <LoadingSkeleton>
          <RecordHero
            picture={hasPicture ? <span className="block size-13" /> : null}
            eyebrow="Where it belongs"
            title="The name of the record"
            facts="A line with a few facts"
          >
            <StepsBar names={STEPS} done={1} />
          </RecordHero>
        </LoadingSkeleton>
      </div>
      {hasSide ? <RecordColumns side={facts}>{work}</RecordColumns> : work}
    </PageContent>
  );
}
