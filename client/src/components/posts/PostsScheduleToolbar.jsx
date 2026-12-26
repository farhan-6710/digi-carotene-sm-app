import { PostsListPeriod } from "@/components/posts/PostsListPeriod";
import { FadeIn } from "@/components/shared/FadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { POSTS_VIEWS } from "@/constants/posts/postsViews";

// Calendar or list first, so the switch never moves, and the filters on the right. The list also has its month or dates;
// the calendar has its own arrows. On a phone they are in the second row
export function PostsScheduleToolbar({ isList, onIsListChange, filters, ...period }) {
  return (
    <FadeIn kind="heading" className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <ViewSwitch
        label="View"
        items={POSTS_VIEWS}
        value={isList ? "list" : "calendar"}
        onChange={(id) => onIsListChange(id === "list")}
      />
      {isList ? <PostsListPeriod {...period} /> : null}
      <div className="ml-auto">{filters}</div>
    </FadeIn>
  );
}
