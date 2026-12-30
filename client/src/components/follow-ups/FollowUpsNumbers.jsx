import { CalendarClock, Handshake, Phone, UserPlus } from "lucide-react";
import { useSearchParams } from "react-router";

import { StatsCards } from "@/components/shared/StatsCards";
import { FOLLOW_UPS_SHOW_PARAM } from "@/constants/follow-ups/followUps";
import { withUrlParam } from "@/utils/shared/urlParamUtils";

// How much there is to do, by kind. A click shows only that kind, a second click everything again.
// day: null for today, else a picked day, which has only follow-ups and meetings
export function FollowUpsNumbers({ rows, show, day, isLoading }) {
  const [params] = useSearchParams();
  const card = (kind, icon, label, description) => ({
    id: kind,
    icon,
    label,
    value: rows.filter((row) => row.kind === kind).length,
    description,
    isActive: show === kind,
    href: `?${withUrlParam(params, FOLLOW_UPS_SHOW_PARAM, show === kind ? "" : kind, "")}`,
  });

  const cards = day
    ? [card("today", Phone, "Follow-ups", "Due on this day"), card("meeting", Handshake, "Meetings", "On this day")]
    : [
        card("late", CalendarClock, "Late", "Follow-ups past due"),
        card("meeting", Handshake, "Meetings today", "Not done yet"),
        card("today", Phone, "Due today", "Still to come"),
        card("new", UserPlus, "New leads", "Not contacted yet"),
      ];

  return <StatsCards cards={cards} isLoading={isLoading} />;
}
