import { format } from "date-fns";
import { CalendarCheck } from "lucide-react";
import { Link, useLocation } from "react-router";

import { ZoomPicture } from "@/components/results/detail/ZoomPicture";
import { UsualText } from "@/components/results/social-media/UsualText";
import { RecordFact } from "@/components/shared/DetailFact";
import { RecordHero } from "@/components/shared/DetailHero";
import { RecordNumbers } from "@/components/shared/DetailNumbers";
import { Button } from "@/components/ui/button";
import { useResultsPaths } from "@/hooks/results/shared/useResultsPaths";
import { formatCompact, formatPercent } from "@/utils/results/shared/formatters";

// The top card of a post: the picture, did it do well next to a usual post, and what to do next.
// verdict: from getPostVerdict, null while the other posts load or when they did not load
export function PostResultsHero({ post, username, usual, verdict, back, actions }) {
  const { postsPath } = useResultsPaths();
  // The same account and period as the list, with the most seen posts first
  const { search } = useLocation();
  const bestPosts = new URLSearchParams(search);
  bestPosts.set("sort", "reach");

  const toHint = (id, text) =>
    usual ? (
      <>
        {text}, <UsualText now={post[id]} usual={usual[id]} /> than usual
      </>
    ) : (
      text
    );

  return (
    <RecordHero
      back={back}
      eyebrow={`Instagram · @${username}`}
      title={`${post.mediaType} post`}
      actions={actions}
      facts={
        <RecordFact icon={CalendarCheck} label="Posted">
          {format(new Date(post.postedAt), "EEEE, MMMM d, yyyy 'at' h:mm a")}
        </RecordFact>
      }
      nextStep={
        verdict ? (
          <section aria-label="Next step" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="min-w-0 flex-1 basis-60">
              <h2 className="text-xs text-muted-foreground">Next step</h2>
              <p className="mt-0.5 font-medium">{verdict.tip}</p>
            </div>
            <Button asChild variant="outline">
              <Link to={`${postsPath}?${bestPosts}`}>See the best posts</Link>
            </Button>
          </section>
        ) : null
      }
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:gap-5">
        <ZoomPicture src={post.postThumbnail} alt="The picture of this post" />
        <div className="@container min-w-0 flex-1 space-y-4">
          {verdict ? <p className="section-title">{verdict.title}</p> : null}
          <RecordNumbers
            numbers={[
              { label: "Reach", value: formatCompact(post.reach), hint: toHint("reach", "people saw it") },
              { label: "Engagement", value: formatPercent(post.engagementRate), hint: toHint("engagementRate", "of them reacted") },
            ]}
          />
        </div>
      </div>
    </RecordHero>
  );
}
