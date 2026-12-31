import { CalendarDays } from "lucide-react";

import { AdItemComparison } from "@/components/results/campaigns/AdItemComparison";
import { ZoomPicture } from "@/components/results/shared/ZoomPicture";
import { AdStatusLabel } from "@/components/results/shared/AdStatusLabel";
import { DetailFact } from "@/components/shared/DetailFact";
import { DetailHero } from "@/components/shared/DetailHero";
import { DetailNumbers } from "@/components/shared/DetailNumbers";
import { getAdResultNumbers, getAdResultTitle } from "@/utils/results/campaigns/adResult";

// The top card of a campaign, ad set or ad: what it brought for the money in the chosen period, and how that compares.
// Its name stands above the tabs. Only an ad has a picture
export function AdItemHero({ level, itemId, view, account, periodLabel, learningPath }) {
  const dayCount = view.dailyRows.length;

  return (
    <DetailHero
      eyebrow={`Results · ${periodLabel}`}
      title={<h2 className="big-number wrap-anywhere">{getAdResultTitle(view)}</h2>}
      facts={
        <>
          <DetailFact label="Status">
            <AdStatusLabel status={view.status} />
          </DetailFact>
          {dayCount > 0 ? (
            <DetailFact icon={CalendarDays} label="Active days">
              {dayCount} {dayCount === 1 ? "day" : "days"} with ads
            </DetailFact>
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
              <DetailNumbers numbers={getAdResultNumbers(view)} />
            </div>
          ) : null}
        </div>
      ) : null}
    </DetailHero>
  );
}
