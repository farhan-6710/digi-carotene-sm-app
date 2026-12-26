import { format, parseISO } from "date-fns";

import { buildPostsPath } from "@/constants/routes/postsRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { getRenewal } from "@/utils/clients/clientAccountUtils";
import { isPostLate } from "@/utils/dashboard/isPostLate";
import { POSTS_CLIENTS_PARAM, POSTS_SHOW_PARAM } from "@/utils/posts/postsManagementUrlParams";
import { daysAwayText } from "@/utils/production-plans/shootDay";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

const shortDay = (day) => format(parseISO(day), "MMM d");

export const buildLatePostsPath = (clientId) =>
  buildPostsPath(null, { [POSTS_SHOW_PARAM]: "late", [POSTS_CLIENTS_PARAM]: clientId });

// How many posts of a client should be out already. Undefined when the posts did not load
export const countLatePosts = (posts, now) =>
  posts?.filter((post) => post.to_be_posted_date && isPostLate(post, now)).length;

// The numbers in the top card of a client: the posts of this month, the late ones, the next shoot and the renewal.
// What does not exist is left out. Posts that did not load are "—",
// and null, for a person who may not see them, leaves them out. href: the page the number opens
export function buildClientNumbers(client, posts, plans, now = new Date()) {
  const today = serializeUrlDate(now);
  const monthPosts = posts?.filter((post) => post.to_be_posted_date?.startsWith(today.slice(0, 7))) ?? [];
  const open = monthPosts.filter((post) => post.status !== "posted").length;
  const late = countLatePosts(posts, now);
  const [shoot] = plans.filter((plan) => plan.shoot_date >= today).toSorted((a, b) => a.shoot_date.localeCompare(b.shoot_date));
  const renewal = getRenewal(client, now);

  return [
    posts === undefined && { label: "Posted this month", value: "—" },
    monthPosts.length > 0 && {
      label: "Posted this month",
      value: `${monthPosts.length - open} of ${monthPosts.length}`,
      hint: open ? `${open} still to go out` : "All are out",
    },
    posts === undefined && { label: "Late posts", value: "—" },
    posts?.length > 0 && {
      label: "Late posts",
      value: late,
      isBad: late > 0,
      href: late > 0 ? buildLatePostsPath(client.id) : null,
    },
    shoot && {
      label: "Next shoot",
      value: shortDay(shoot.shoot_date),
      hint: daysAwayText(shoot.shoot_date, now),
      href: buildProductionPlanDetailPath(shoot.id),
    },
    client.renewal_date && {
      label: "Renewal",
      value: shortDay(client.renewal_date),
      hint: renewal?.text,
      isBad: renewal?.isLate,
    },
  ].filter(Boolean);
}
