import type { Post, StatusKey } from "@/features/posts-management/types/types";
import { parseDateTime } from "@/features/posts-management/utils/postDelayUtils";
import { getTodayPostStatusSortOrder } from "@/features/team-dashboard/constants/teamTodaysPosts";
import type { TeamTodaysPostItem } from "@/features/team-dashboard/types/types";
import {
  buildDashboardPostLabel,
  buildTodaysPostScheduleLabel,
  getPostDueTimestamp,
  isPostOverdue,
} from "@/features/team-dashboard/utils/teamDashboardPostUtils";

export function mapPostsToTodaysPosts(posts: Post[]): TeamTodaysPostItem[] {
  const now = new Date();

  return posts
    .map((post) => {
      const dueAt = parseDateTime(post.to_be_posted_date, post.to_be_posted_time);
      const isOverdue = isPostOverdue(post, now);

      return {
        item: {
          id: post.id,
          label: buildDashboardPostLabel(post),
          postStatus: post.status,
          toBePostedTime: post.to_be_posted_time,
          scheduleLabel: buildTodaysPostScheduleLabel(
            post.to_be_posted_time,
            now,
            dueAt,
            post.status,
          ),
          isOverdue,
        },
        dueAt: getPostDueTimestamp(post),
        statusOrder: getTodayPostStatusSortOrder(post.status),
      };
    })
    .sort((a, b) => {
      if (a.statusOrder !== b.statusOrder) {
        return a.statusOrder - b.statusOrder;
      }

      if (a.item.isOverdue !== b.item.isOverdue) {
        return a.item.isOverdue ? -1 : 1;
      }

      return a.dueAt - b.dueAt;
    })
    .map(({ item }) => item);
}

/** Today's post after a status change: posted clears "overdue" and the schedule label follows the new status. */
export function withTodayPostStatus(item: TeamTodaysPostItem, status: StatusKey, now = new Date()): TeamTodaysPostItem {
  const dueAt = parseDateTime(now.toISOString().slice(0, 10), item.toBePostedTime);
  return {
    ...item,
    postStatus: status,
    isOverdue: status === "posted" ? false : item.isOverdue,
    scheduleLabel: buildTodaysPostScheduleLabel(item.toBePostedTime, now, dueAt, status),
  };
}
