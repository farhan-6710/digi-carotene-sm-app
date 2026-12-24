import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { FadeIn } from "@/components/shared/FadeIn";
import { statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { cn } from "@/lib/utils";
import { getLateNote, wasPostedLate } from "@/utils/posts/lateNote";
import { toDayAndTimeText } from "@/utils/posts/plannedText";

const STEP_NAMES = ["Editing", "Approval", "Scheduled", "Posted"];

// How far a post is: the day it goes out and the four steps to get there. Who may change posts changes the status here
export function PostProgressCard({ post, canUpdate }) {
  const lateNote = getLateNote(post);
  const isPosted = post.status === "posted";
  const plannedDay = toDayAndTimeText(post.to_be_posted_date, post.to_be_posted_time);
  const { done, isWaiting } = POST_STEPS[post.status];
  const current = isWaiting ? done : done - 1;

  return (
    <FadeIn as="section" className="space-y-5 raised-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{isPosted ? "Posted on" : "Planned for"}</p>
          <p className="mt-1 section-title">{isPosted ? toDayAndTimeText(post.posted_date, post.posted_time) : plannedDay}</p>
          {lateNote ? <p className="mt-0.5 font-semibold text-destructive">{lateNote}</p> : null}
          {isPosted ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {wasPostedLate(post) ? "Later than planned: " : "Planned for "}
              {plannedDay}
            </p>
          ) : null}
        </div>
        {canUpdate ? <PostStatusMenu post={post} hasSteps={false} /> : <p className="font-semibold">{statusLabels[post.status]}</p>}
      </div>
      <ol className="grid grid-cols-4 gap-1.5">
        {STEP_NAMES.map((name, index) => (
          <li key={name} aria-current={index === current ? "step" : undefined} className="min-w-0 space-y-2">
            <span
              aria-hidden="true"
              className={cn(
                "block h-2 rounded-full",
                index < done ? "bg-primary" : index === done && isWaiting ? "bg-primary/45" : "bg-track",
              )}
            />
            <span className={cn("block text-xs", index === current ? "font-semibold" : "text-muted-foreground")}>{name}</span>
          </li>
        ))}
      </ol>
    </FadeIn>
  );
}
