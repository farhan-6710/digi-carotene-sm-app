import { PromisedPostsBar } from "@/components/projects/PromisedPostsBar";
import { cn } from "@/lib/utils";
import { getDaysLeft, getProgressLabel } from "@/utils/projects/monthProgress";

const countPosts = (posts, status) => posts.filter((post) => post.status === status).length;

// The promise of this month, the heart of the top card of a social media project: how many posts are out, whether that
// is enough for today, and the same for each type of post. progress: from getMonthProgress
export function ProjectMonth({ project, progress, today }) {
  const { promised, done, expected, behindBy, types, monthPosts } = progress;
  const posted = countPosts(monthPosts, "posted");
  const scheduled = countPosts(monthPosts, "scheduled");
  const inProgress = monthPosts.length - posted - scheduled;
  const pipeline = [scheduled > 0 && `${scheduled} scheduled`, inProgress > 0 && `${inProgress} in progress`]
    .filter(Boolean)
    .join(", ");
  const daysLeft = getDaysLeft(today);
  const hasPromise = promised > 0;
  // A closed project is not late with anything
  const isBehind = project.is_active && behindBy > 0;

  return (
    <section aria-label="This month" className="space-y-3 border-t pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p>
          <span className="big-number tabular-nums">{hasPromise ? `${done} of ${promised}` : posted}</span>{" "}
          <span className="text-muted-foreground">
            {hasPromise ? "promised posts done this month" : "posted this month"}
          </span>
        </p>
        {project.is_active ? (
          <p className="text-muted-foreground">
            {hasPromise ? (
              <span className={cn("font-semibold", isBehind ? "text-destructive" : "text-foreground")}>
                {getProgressLabel(progress)}
              </span>
            ) : null}
            {hasPromise ? " · " : null}
            {daysLeft} {daysLeft === 1 ? "day" : "days"} left
          </p>
        ) : null}
      </div>

      {hasPromise ? (
        <PromisedPostsBar promised={promised} done={done} expected={expected} className="max-w-none" />
      ) : null}

      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground tabular-nums">
        {types
          .filter((item) => item.promised > 0)
          .map((item) => (
            <li key={item.type}>
              {item.label}{" "}
              <span className="font-semibold text-foreground">
                {item.posted} of {item.promised}
              </span>
            </li>
          ))}
        {pipeline ? <li>{pipeline}</li> : null}
        {hasPromise && project.is_active ? <li className="sm:ml-auto">The line is today: {expected} should be done</li> : null}
      </ul>
    </section>
  );
}
