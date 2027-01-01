import { Link, useLocation } from "react-router";

import { Frame, FrameHeader, FramePanel, FrameTitle } from "@/components/reui/frame";
import { CardLink } from "@/components/shared/CardLink";
import { PostPicture } from "@/components/results/social-media/PostPicture";
import { FadeIn } from "@/components/shared/FadeIn";
import { Illustration } from "@/components/shared/Illustration";
import { useResultsPaths } from "@/hooks/results/shared/useResultsPaths";
import { dayLabel, formatCompact } from "@/utils/results/shared/formatters";
import { sortPosts } from "@/utils/results/social-media/postsList";

const SHOWN_POSTS = 5;

// One post with the number that decides. Facebook gives us no pictures and no page of a post
function BestPost({ post, sortBy, isFacebook }) {
  const { buildPostDetailPath } = useResultsPaths();
  const { search } = useLocation();

  return (
    <li className="relative flex flex-1 items-center gap-3 py-2.5">
      {isFacebook ? null : <PostPicture src={post.postThumbnail} className="size-11" />}
      <div className="min-w-0 flex-1">
        {isFacebook ? (
          <p className="line-clamp-2 sm:line-clamp-1 font-semibold wrap-anywhere">{post.caption}</p>
        ) : (
          // The whole row is the link
          <Link
            to={`${buildPostDetailPath(post.id)}${search}`}
            className="line-clamp-2 sm:line-clamp-1 font-semibold wrap-anywhere outline-none after:absolute after:inset-0 after:rounded-md hover:text-primary focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            {post.caption}
          </Link>
        )}
        <p className="mt-0.5 text-xs text-muted-foreground">
          {isFacebook ? null : `${post.mediaType} · `}
          {dayLabel(post.postedAt.slice(0, 10))}
        </p>
      </div>
      <p className="shrink-0 text-right">
        <span className="block font-semibold tabular-nums">{formatCompact(post[sortBy.value])}</span>
        <span className="text-xs text-muted-foreground">{sortBy.unit}</span>
      </p>
    </li>
  );
}

// The best posts of the period. sortBy: the number that decides, such as { value: "reach", unit: "reached" }
export function BestPostsCard({ posts, sortBy, isFacebook = false }) {
  const { postsPath } = useResultsPaths();
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  params.set("sort", sortBy.value);
  const best = sortPosts(posts, sortBy.value).slice(0, SHOWN_POSTS);

  return (
    <FadeIn as="section" aria-labelledby="best-posts" className="grid min-w-0">
      <Frame>
        <FrameHeader className="flex-row items-center justify-between gap-4">
          <FrameTitle id="best-posts">Best posts</FrameTitle>
          {best.length > 0 ? <CardLink to={`${postsPath}?${params}`}>All posts</CardLink> : null}
        </FrameHeader>

        {best.length > 0 ? (
          <FramePanel className="flex py-0">
            <ol className="flex min-w-0 flex-1 flex-col divide-y">
              {best.map((post) => (
                <BestPost key={post.id} post={post} sortBy={sortBy} isFacebook={isFacebook} />
              ))}
            </ol>
          </FramePanel>
        ) : (
          <FramePanel className="flex flex-col items-center justify-center gap-3 py-8 text-center text-muted-foreground">
            <Illustration name="no-posts" />
            No posts in this period. Choose another period.
          </FramePanel>
        )}
      </Frame>
    </FadeIn>
  );
}
