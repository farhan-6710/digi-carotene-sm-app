import { format, parseISO } from "date-fns";
import { CalendarCheck, CalendarSync, Camera, ClockAlert } from "lucide-react";

import { buildPostsPath } from "@/constants/routes/postsRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { getRenewal } from "@/utils/clients/clientAccountUtils";
import { isPostLate } from "@/utils/dashboard/isPostLate";
import { POSTS_CLIENTS_PARAM, POSTS_SHOW_PARAM } from "@/utils/posts/postsManagementUrlParams";
import { daysAwayText } from "@/utils/production-plans/shootDay";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

const shortDay = (day) => format(parseISO(day), "MMM d");

// The headline numbers of a client: the posts of this month, the late ones, the next shoot and the renewal.
// Without posts, while they load or fail, their numbers are "—"
export function buildClientCards(client, posts, plans, now = new Date()) {
  const today = serializeUrlDate(now);
  const monthPosts = posts?.filter((post) => post.to_be_posted_date?.startsWith(today.slice(0, 7)));
  const posted = monthPosts?.filter((post) => post.status === "posted").length;
  const late = posts?.filter((post) => post.to_be_posted_date && isPostLate(post, now)).length;
  const [shoot] = plans.filter((plan) => plan.shoot_date >= today).toSorted((a, b) => a.shoot_date.localeCompare(b.shoot_date));

  return [
    {
      id: "month",
      icon: CalendarCheck,
      label: "Posted this month",
      value: monthPosts ? `${posted} of ${monthPosts.length}` : "—",
      description: monthPosts ? `${monthPosts.length - posted} still to go out` : null,
    },
    {
      id: "late",
      icon: ClockAlert,
      label: "Late posts",
      value: late ?? "—",
      change: late ? { text: "Open them", isGood: false } : null,
      href: late ? buildPostsPath(null, { [POSTS_SHOW_PARAM]: "late", [POSTS_CLIENTS_PARAM]: client.id }) : null,
    },
    {
      id: "shoot",
      icon: Camera,
      label: "Next shoot",
      value: shoot ? shortDay(shoot.shoot_date) : "—",
      description: shoot ? daysAwayText(shoot.shoot_date, now) : "None is planned",
      href: shoot ? buildProductionPlanDetailPath(shoot.id) : null,
    },
    {
      id: "renewal",
      icon: CalendarSync,
      label: "Renewal",
      value: client.renewal_date ? shortDay(client.renewal_date) : "—",
      description: client.renewal_date ? (getRenewal(client, now)?.text ?? null) : "No date yet",
    },
  ];
}
