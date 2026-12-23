import { useSearchParams } from "react-router";

import { StatsCards } from "@/components/shared/StatsCards";
import { FOLLOW_UPS_SHOW_PARAM } from "@/constants/crm/followUps";
import { withUrlParam } from "@/utils/shared/urlParamUtils";

// How much there is to do, by kind. A click shows only that kind, a second click everything again.
// day: null for today, else a picked day, which has only follow-ups and meetings
export function FollowUpsNumbers({ rows, show, day, isLoading }) {
  const [params] = useSearchParams();
  const card = (kind, label, description) => ({
    id: kind,
    label,
    value: rows.filter((row) => row.kind === kind).length,
    description,
    isActive: show === kind,
    href: `?${withUrlParam(params, FOLLOW_UPS_SHOW_PARAM, show === kind ? "" : kind, "")}`,
  });

  const cards = day
    ? [card("today", "Follow-ups", "Due on this day"), card("meeting", "Meetings", "On this day")]
    : [
        card("late", "Late", "Follow-ups past due"),
        card("meeting", "Meetings today", "Not done yet"),
        card("today", "Due today", "Still to come"),
        card("new", "New leads", "Not contacted yet"),
      ];

  return <StatsCards cards={cards} isLoading={isLoading} />;
}
