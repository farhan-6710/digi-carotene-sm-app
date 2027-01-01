import { Eye, Heart, UserPlus, Users } from "lucide-react";

import { FadeIn } from "@/components/shared/FadeIn";
import { StatsCards } from "@/components/shared/StatsCards";
import { dayLabel, formatCompact } from "@/utils/results/shared/formatters";
import { getChangePercent } from "@/utils/results/social-media/comparePeriods";

function getComparedText(hasNumbers, periodBefore) {
  if (!hasNumbers) return "There are no numbers for these days yet. Choose an older period.";
  if (!periodBefore) {
    return "Nothing to compare with: the numbers go back about 90 days. Choose a shorter or newer period.";
  }
  const { days, from, to } = periodBefore;
  const length = days === 1 ? "day" : `${days} days`;
  return `Compared with the ${length} before: ${dayLabel(from)} – ${dayLabel(to)}.`;
}

// How much a number changed, for its card: "↑ 12%" and "from 1,240". before: the number of the period before
function describeChange(now, before) {
  const percent = getChangePercent(now, before);
  if (percent === null) return { description: `${formatCompact(before)} before` };
  if (percent === 0) return { description: "Same as before" };
  return {
    change: { text: `${Math.abs(percent)}%`, isGood: percent > 0, direction: percent > 0 ? "up" : "down" },
    description: `from ${formatCompact(before)}`,
  };
}

// The four numbers of the overview, each next to the one of the period before.
// now, before: see sumInstagram. before is undefined while it loads and when there is nothing to compare with.
// periodBefore: see getPeriodBefore. hasNumbers: false shows "—" in place of 0, see hasNumbersIn
export function OverviewNumbers({ followers, now, before, periodBefore, hasNumbers, reachLabel, isLoading }) {
  const shown = hasNumbers ? now : undefined;
  const toCard = (id, icon, label) => ({
    id,
    icon,
    label,
    value: shown?.[id] === undefined ? "—" : formatCompact(shown[id]),
    ...(shown?.[id] === undefined || before?.[id] === undefined ? {} : describeChange(shown[id], before[id])),
  });

  const cards = [
    { id: "followers", icon: Users, label: "Followers", value: formatCompact(followers) },
    toCard("newFollowers", UserPlus, "New followers"),
    toCard("reach", Eye, reachLabel),
    toCard("interactions", Heart, "Interactions"),
  ];

  return (
    <div className="space-y-2.5">
      <StatsCards cards={cards} isLoading={isLoading} />
      <FadeIn as="p" kind="heading" className="text-xs text-muted-foreground">
        {getComparedText(hasNumbers, periodBefore)}
      </FadeIn>
    </div>
  );
}
