import { CalendarDays } from "lucide-react";

import { AdItemComparison } from "@/components/results/detail/AdItemComparison";
import { ZoomPicture } from "@/components/results/detail/ZoomPicture";
import { AdStatusLabel } from "@/components/results/shared/AdStatusLabel";
import { RecordFact } from "@/components/shared/DetailFact";
import { RecordHero } from "@/components/shared/DetailHero";
import { RecordNumbers } from "@/components/shared/DetailNumbers";
import { getAdResultNumbers, getAdResultTitle } from "@/utils/results/campaigns/adResult";

// The top card of a campaign, ad set or ad: what it brought for the money in the chosen period, and how that compares.
// Its name stands above the tabs. Only an ad has a picture
export function AdItemHero({ level, itemId, view, account, periodLabel, learningPath }) {
  const dayCount = view.dailyRows.length;

  return (
    <RecordHero
      eyebrow={`Results · ${periodLabel}`}
      title={<h2 className="big-number wrap-anywhere">{getAdResultTitle(view)}</h2>}
      facts={
        <>
          <RecordFact label="Status">
            <AdStatusLabel status={view.status} />
          </RecordFact>
          {dayCount > 0 ? (
            <RecordFact icon={CalendarDays} label="Active days">
              {dayCount} {dayCount === 1 ? "day" : "days"} with ads
            </RecordFact>
          ) : null}
        </>
      }
      nextStep={<AdItemComparison level={level} itemId={itemId} account={account} learningPath={learningPath} />}
    >
      {dayCount > 0 || view.thumbnail_url ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:gap-5">
          {view.thumbnail_url ? <ZoomPicture src={view.thumbnail_url} alt={view.name} /> : null}
          {dayCount > 0 ? (
            <div className="@container min-w-0 flex-1">
              <RecordNumbers numbers={getAdResultNumbers(view)} />
            </div>
          ) : null}
        </div>
      ) : null}
    </RecordHero>
  );
}
