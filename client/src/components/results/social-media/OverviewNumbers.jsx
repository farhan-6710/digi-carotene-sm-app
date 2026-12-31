import { Eye, Heart, UserPlus, Users } from "lucide-react";

import { ChangeText } from "@/components/results/social-media/ChangeText";
import { FadeIn } from "@/components/shared/FadeIn";
import { StatsCards } from "@/components/shared/StatsCards";
import { dayLabel, formatCompact } from "@/utils/results/shared/formatters";

function getComparedText(hasNumbers, periodBefore) {
  if (!hasNumbers) return "There are no numbers for these days yet. Choose an older period.";
  if (!periodBefore) {
    return "Nothing to compare with: the numbers go back about 90 days. Choose a shorter or newer period.";
  }
  const { days, from, to } = periodBefore;
  const length = days === 1 ? "day" : `${days} days`;
  return `Compared with the ${length} before: ${dayLabel(from)} – ${dayLabel(to)}.`;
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
    description:
      shown?.[id] === undefined || before?.[id] === undefined ? null : <ChangeText now={shown[id]} before={before[id]} />,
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
