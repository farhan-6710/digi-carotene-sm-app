import { format } from "date-fns";
import { Plus } from "lucide-react";
import { Link, useSearchParams } from "react-router";

import { PostsDayPost } from "@/components/posts-calendar/PostsDayPost";
import { FadeIn } from "@/components/shared/FadeIn";
import { Illustration } from "@/components/shared/Illustration";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { Button } from "@/components/ui/button";
import { buildAddPostsPath, buildPostsDayPath } from "@/constants/routes/postsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { toIsoDay } from "@/utils/shared/isoDay";

// The chosen day beside the calendar, with all its posts. Another day comes in softly
export function PostsDayPanel({ day, posts, isLoading }) {
  const [searchParams] = useSearchParams();
  const canCreate = usePermission().can("posts.create");
  const tab = `${toIsoDay(day)} ${isLoading}`;

  return (
    <FadeIn as="section" className="flex min-h-0 min-w-0 flex-col raised-card p-4 sm:p-5">
      <div className="flex shrink-0 items-start justify-between gap-3">
        <FadeInOnChange tab={tab} className="min-w-0">
          <h2 className="text-lg leading-tight">{format(day, "EEEE, d MMM yyyy")}</h2>
          <p className="mt-1 text-muted-foreground">
            {isLoading ? "Loading…" : posts.length === 0 ? "Nothing planned" : posts.length === 1 ? "1 post" : `${posts.length} posts`}
            {posts.length > 0 ? (
              <>
                {" · "}
                <Link to={buildPostsDayPath(day, searchParams)} className="font-medium text-primary hover:underline">
                  Open day
                </Link>
              </>
            ) : null}
          </p>
        </FadeInOnChange>
        {canCreate ? (
          <Button asChild className="shrink-0">
            <Link to={buildAddPostsPath({ date: day })}>
              <Plus aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Add post</span>
            </Link>
          </Button>
        ) : null}
      </div>

      <FadeInOnChange tab={tab} className="flex min-h-0 flex-1 flex-col">
        {isLoading ? (
          <RowsSkeleton rows={4} className="mt-2" />
        ) : posts.length === 0 ? (
          <div className="mt-4 grid gap-3 px-4 py-6 text-center text-muted-foreground">
            <Illustration name="free-day" />
            {canCreate ? "Add a post for this day, or pick another day." : "Pick another day to see its posts."}
          </div>
        ) : (
          <ul className="-mx-1 mt-4 grid min-h-0 content-start gap-2.5 overflow-y-auto px-1 pb-1">
            {posts.map((post) => (
              <PostsDayPost key={post.id} post={post} />
            ))}
          </ul>
        )}
      </FadeInOnChange>
    </FadeIn>
  );
}
