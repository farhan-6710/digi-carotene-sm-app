import { format } from "date-fns";
import { Plus } from "lucide-react";
import { Link } from "react-router";

import { PagedList } from "@/components/shared/PagedList";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { buildAddPostsPath, buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { getLateNote } from "@/utils/posts/lateNote";
import { getPostTitle } from "@/utils/posts/postNames";

// The posts of the day that is chosen in the calendar of a phone
export function PostsPhoneDay({ day, posts, dayPath, canCreate }) {
  return (
    <section className="border-t">
      <div className="flex items-center justify-between gap-2 px-4 pt-3">
        <h2 className="section-title">{format(day, "EEE, MMMM d")}</h2>
        <div className="flex items-center gap-1">
          {canCreate ? (
            <Button asChild variant="outline" size="icon-sm">
              <Link to={buildAddPostsPath({ date: day })} aria-label={`Add a post on ${format(day, "MMMM d")}`}>
                <Plus aria-hidden="true" />
              </Link>
            </Button>
          ) : null}
          {posts.length > 0 ? (
            <Button asChild variant="outline" size="sm">
              <Link to={dayPath}>Open day</Link>
            </Button>
          ) : null}
        </div>
      </div>

      {posts.length === 0 ? <p className="px-4 pt-2 pb-5 text-muted-foreground">No posts on this day.</p> : null}
      <PagedList
        className="mt-2 divide-y"
        rows={posts}
        resetKey={dayPath}
        renderRow={(post) => {
          const lateNote = getLateNote(post);
          return (
            <li key={post.id}>
              <Link to={buildPostDetailPath(post.id)} className="block space-y-1 px-4 py-3">
                <span className="block font-semibold wrap-anywhere">{getPostTitle(post)}</span>
                <span className="block text-xs text-muted-foreground wrap-anywhere">
                  {[post.to_be_posted_time, post.client_name ?? post.project_name].filter(Boolean).join(" · ")}
                  {lateNote ? <span className="text-destructive"> · {lateNote}</span> : null}
                </span>
                <StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} />
              </Link>
            </li>
          );
        }}
      />
    </section>
  );
}
