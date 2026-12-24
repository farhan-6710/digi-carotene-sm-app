import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { buildCampaignLearningView } from "@/utils/growth/learning/buildCampaignLearningView";
import { gapStatusLabel } from "@/utils/growth/learning/gapStatus";
import { mainNumberText } from "@/utils/growth/learning/learningWords";
import { loadLearning } from "@/utils/growth/learning/loadLearning";

const COMPARED_DAYS = 7;

// The last row of the top card of a campaign, ad set or ad: how its main number does next to the benchmark,
// with the way to Learning, which says more. It always looks at the last 7 days, not at the chosen period
export function AdItemComparison({ level, itemId, account, learningPath }) {
  // Fetch what the Learning tab shows, so it opens at once too
  const query = useQuery({
    queryKey: QUERY_KEYS.LEARNING(account.id, level, itemId),
    queryFn: () => loadLearning(level, account, itemId),
  });
  const learning = query.data;
  const view = learning
    ? buildCampaignLearningView({ learning, account, rangeDays: COMPARED_DAYS, chartKpi: learning.kpi_config.primary_kpi })
    : null;
  const main = view?.kpis.find((kpi) => kpi.primary);

  let text = "There are no numbers to compare yet.";
  if (query.isPending) text = "Comparing with the benchmark…";
  else if (view) text = mainNumberText(view);
  else if (query.isError) text = "The comparison did not load. Open Learning to try again.";

  return (
    <section aria-label="Compared with the benchmark" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-xs text-muted-foreground">
          Last {COMPARED_DAYS} days{view ? `. ${view.rangeNote}` : null}
        </h2>
        {main ? (
          <StatusLabel
            label={gapStatusLabel(main.status)}
            isOn={main.status === "on_track"}
            className={main.status === "off_track" ? "mt-1 font-semibold text-destructive" : "mt-1 font-semibold"}
          />
        ) : null}
        <p className="mt-0.5 wrap-anywhere">{text}</p>
      </div>
      <Button asChild variant="outline">
        <Link to={learningPath}>Open Learning</Link>
      </Button>
    </section>
  );
}
