import { Eye, Heart, UserPlus, Users } from "lucide-react";

import { ChangeText } from "@/components/results/social-media/ChangeText";
import { FadeIn } from "@/components/shared/FadeIn";
import { StatsCards } from "@/components/shared/StatsCards";
import { dayLabel, formatCompact } from "@/utils/results/shared/formatters";

function getComparedText(periodBefore) {
  if (!periodBefore) {
    return "Nothing to compare with: the numbers go back about 90 days. Choose a shorter or newer period.";
  }
  const { days, from, to } = periodBefore;
  const length = days === 1 ? "day" : `${days} days`;
  return `Compared with the ${length} before: ${dayLabel(from)} – ${dayLabel(to)}.`;
}

// The four numbers of the overview, each next to the one of the period before.
// now, before: see sumInstagram. before is undefined while it loads and when there is nothing to compare with.
// periodBefore: see getPeriodBefore
export function OverviewNumbers({ followers, now, before, periodBefore, reachLabel, isLoading }) {
  const toCard = (id, icon, label) => ({
    id,
    icon,
    label,
    value: now?.[id] === undefined ? "—" : formatCompact(now[id]),
    description:
      now?.[id] === undefined || before?.[id] === undefined ? null : <ChangeText now={now[id]} before={before[id]} />,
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
        {getComparedText(periodBefore)}
      </FadeIn>
    </div>
  );
}
